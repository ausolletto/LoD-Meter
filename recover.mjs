import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {scanJournal,writeAll} from './journal.mjs';
import {writeJsonAtomic} from './recording.mjs';

export function recoverJournal(source,destination){
  source=path.resolve(source);destination=path.resolve(destination);
  if(source.toLowerCase()===destination.toLowerCase())throw Error('Recovery must use a NEW file');
  if(fs.existsSync(destination)||fs.existsSync(destination+'.session.json'))throw Error('Recovery destination exists');
  let original=null;
  try{original=JSON.parse(fs.readFileSync(source+'.session.json','utf8'));}catch{}
  for(const ownerFile of [source+'.writer.lock']){
    if(!fs.existsSync(ownerFile))continue;
    let owner;try{owner=JSON.parse(fs.readFileSync(ownerFile,'utf8'));}catch{throw Error('Unreadable writer lease; verify the collector has exited before recovery');}
    try{process.kill(owner.pid,0);throw Error('Writer process is still alive; recovery refused');}catch(error){if(error.code!=='ESRCH')throw error;}
  }
  const before=fs.statSync(source);
  writeJsonAtomic(destination+'.session.json',{schemaVersion:2,sessionId:original?.sessionId??null,captureFile:destination,status:'incomplete',complete:false,error:'Recovery not finalized; original evidence preserved',recovery:{source}});
  const fd=fs.openSync(destination,'wx');let scan;
  try {
    scan=scanJournal(source,{tolerateDamage:true,onRecord:(_,bytes)=>writeAll(fs,fd,bytes)});
    fs.fsyncSync(fd);
  }finally{fs.closeSync(fd);}
  const after=fs.statSync(source);
  const changed=before.size!==after.size||before.mtimeMs!==after.mtimeMs;
  const report={source,sourceSha256:scan.sha256,sourceBytes:scan.bytes,recoveredBytes:scan.validBytes,unrecoveredBytes:scan.bytes-scan.validBytes,events:scan.events,accepted:scan.accepted,firstProblem:scan.problem,sourceChangedDuringRead:changed,originalStatus:original?.status??'unknown'};
  writeJsonAtomic(destination+'.session.json',{schemaVersion:2,sessionId:scan.meter.identity.sessionId??null,captureFile:destination,status:'incomplete',complete:false,error:changed?'Source changed during recovery':'Recovered prefix only; original capture completeness is not established',recovery:report});
  return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{if(process.argv.length!==4)throw Error('Usage: node recover.mjs ORIGINAL.ndjson NEW-RECOVERED.ndjson');console.log(JSON.stringify(recoverJournal(process.argv[2],process.argv[3]),null,2));}
  catch(error){console.error(error.message);process.exitCode=1;}
}
