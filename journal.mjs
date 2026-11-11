import fs from 'node:fs';
import crypto from 'node:crypto';
import {Meter,validateEvent} from './engine.mjs';

export function compareJournalBytes(raw,journal) {
  const fingerprint=file=>{const fd=fs.openSync(file,'r'),buffer=Buffer.alloc(1024*1024),hash=crypto.createHash('sha256');let bytes=0,n;
    try{while((n=fs.readSync(fd,buffer,0,buffer.length,null))>0){bytes+=n;hash.update(buffer.subarray(0,n));}}finally{fs.closeSync(fd);}
    return {bytes,sha256:hash.digest('hex')};};
  const a=fingerprint(raw),b=fingerprint(journal);
  return {byteIdentical:a.bytes===b.bytes&&a.sha256===b.sha256,rawBytes:a.bytes,journalBytes:b.bytes,rawSha256:a.sha256,journalSha256:b.sha256};
}

export function writeAll(io, fd, bytes) {
  let at = 0;
  while (at < bytes.length) {
    const n = io.writeSync(fd, bytes, at, bytes.length-at);
    if (!Number.isInteger(n) || n <= 0) throw Error('Journal short write');
    at += n;
  }
}

// Strict scan: only newline-terminated UTF-8 records are recoverable. Stop at
// the first invalid record; never skip a hole or infer a missing event.
export function scanJournal(file, {onRecord, tolerateDamage=false, allowFinalRecord=false}={}) {
  const meter = new Meter(), hash = crypto.createHash('sha256');
  const fd = fs.openSync(file,'r'), chunk = Buffer.alloc(1024*1024), decoder = new TextDecoder('utf-8',{fatal:true});
  let pending=Buffer.alloc(0), bytes=0, validBytes=0, lines=0, events=0, accepted=0, problem=null;
  const consume=(line, raw)=>{
    lines++;
    let event=null;
    try {
      const text=decoder.decode(line);
      if(text.trim()) { event=JSON.parse(text);validateEvent(event);if(meter.ingest(event))accepted++;events++; }
    } catch(error) { problem={line:lines,byteOffset:validBytes,message:error.message}; }
    if(!problem){onRecord?.(event,raw);validBytes += raw.length;}
  };
  try {
    let n;
    while((n=fs.readSync(fd,chunk,0,chunk.length,null))>0) {
      const data=chunk.subarray(0,n);hash.update(data);bytes+=n;
      if(problem)continue;
      pending=Buffer.concat([pending,data]);let start=0,index;
      while((index=pending.indexOf(10,start))!==-1) {
        consume(pending.subarray(start,index),pending.subarray(start,index+1));start=index+1;
        if(problem)break;
      }
      pending=problem?Buffer.alloc(0):Buffer.from(pending.subarray(start));
      if(pending.length>16*1024*1024)problem={line:lines+1,byteOffset:validBytes,message:'Record exceeds 16 MiB'};
    }
    if(!problem&&pending.length) {
      let legacyFinal=allowFinalRecord&&!meter.identity.strict;
      if(legacyFinal){try{legacyFinal=JSON.parse(decoder.decode(pending)).captureSequence===undefined;}catch{legacyFinal=false;}}
      if(legacyFinal)consume(pending,pending);
      else problem={line:lines+1,byteOffset:validBytes,message:'Unterminated final journal record'};
    }
  } finally { fs.closeSync(fd); }
  const result={meter,bytes,validBytes,lines,events,accepted,sha256:hash.digest('hex'),problem};
  if(problem&&!tolerateDamage)throw Error(`${file}:${problem.line}: ${problem.message}; recover to a NEW file with recover.mjs`);
  return result;
}

export function openJournal(file, {mode='new',sessionId=null,io=fs}={}) {
  if(!['new','resume'].includes(mode))throw Error('Explicit journal mode required');
  // The sibling lease is exclusive even before the first accepted batch. A
  // crashed lease is never deleted automatically: recover to a fresh filename.
  const lock=file+'.writer.lock';let lockFd,fd=null;
  try {
    lockFd=io.openSync(lock,'wx');writeAll(io,lockFd,Buffer.from(JSON.stringify({pid:process.pid,sessionId,startedAt:new Date().toISOString()})));io.fsyncSync(lockFd);
    if(mode==='new'&&io.existsSync(file))throw Error('Journal exists; choose a new file or explicit resume');
    const beforeScan=mode==='resume'?io.statSync(file):null;
    const scan=mode==='resume'?scanJournal(file):null;
    if(beforeScan){const after=io.statSync(file);if(after.size!==beforeScan.size||after.mtimeMs!==beforeScan.mtimeMs||after.ino!==beforeScan.ino)throw Error('Journal changed during resume validation');}
    const meter=scan?.meter??new Meter();
    if(sessionId&&meter.identity.sessionId&&meter.identity.sessionId!==sessionId)throw Error('Journal session mismatch');
    const manifest=mode==='resume'&&io.existsSync(file+'.session.json')?JSON.parse(io.readFileSync(file+'.session.json','utf8')):null;
    const sealed=manifest?.schemaVersion>=2&&manifest.complete===true;
    let poisoned=null,closed=false,expectedBytes=scan?.bytes??0,fileIdentity=null;
    return {
      meter, scan,
      append(batch) {
        if(closed||poisoned)throw Error(poisoned||'Journal closed');
        meter.checkBatch(batch);
        if(sealed&&batch.some(e=>e.captureSequence===undefined||e.captureSequence>meter.identity.lastSequence))throw Error('Completed recording is sealed; start a new recording');
        if(!batch.length)return;
        try {
          if(fd===null){fd=io.openSync(file,mode==='new'?'wx':'a');fileIdentity=io.fstatSync(fd);if(beforeScan&&(fileIdentity.ino!==beforeScan.ino||fileIdentity.mtimeMs!==beforeScan.mtimeMs))throw Error('Journal changed after resume validation');}
          const current=io.statSync(file);
          if(current.size!==expectedBytes||current.ino!==fileIdentity.ino||current.dev!==fileIdentity.dev)throw Error('Journal changed outside its writer');
          const bytes=Buffer.from(batch.map(e=>JSON.stringify(e)).join('\n')+'\n');
          writeAll(io,fd,bytes);io.fsyncSync(fd);expectedBytes+=bytes.length;
          if(io.fstatSync(fd).size!==expectedBytes)throw Error('Concurrent journal modification');
          // No HTTP success is sent before durable write and deterministic ingest.
          for(const e of batch)meter.ingest(e);
        } catch(error) { poisoned='Journal incomplete: '+error.message;throw Error(poisoned); }
      },
      get incomplete(){return poisoned;},
      close() { if(closed)return;closed=true;try{if(fd!==null)io.closeSync(fd);}finally{io.closeSync(lockFd);io.unlinkSync(lock);} }
    };
  } catch(error) {
    if(lockFd!==undefined){try{io.closeSync(lockFd);}finally{io.unlinkSync(lock);}}
    throw error;
  }
}
