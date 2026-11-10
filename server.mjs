import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {Meter} from './engine-live.mjs';
import {dataPath,historyPath} from './app-paths.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));

// One server owns this journal. Do not share it with another writer.
function appendBatch(journal, batch, io) {
  // Windows append-only handles cannot reliably truncate on rollback.
  // Single-writer ownership lets us append at explicit offsets with an r+ handle.
  let fd;
  try {fd=io.openSync(journal,'r+');}
  catch(error) {if(error.code!=='ENOENT')throw error;fd=io.openSync(journal,'wx+',0o600);}
  let size;
  try {
    size=io.fstatSync(fd).size;
    if(size) {
      const tail=Buffer.alloc(1);
      io.readSync(fd,tail,0,1,size-1);
      if(tail[0]!==10) throw Error('Journal has an incomplete trailing record');
    }
    const bytes=Buffer.from(batch.map(e=>JSON.stringify(e)).join('\n')+'\n');
    let offset=0;
    while(offset<bytes.length) {
      const written=io.writeSync(fd,bytes,offset,bytes.length-offset,size+offset);
      if(written<=0) throw Error('Short journal write');
      offset+=written;
    }
    io.fsyncSync(fd);
  } catch(error) {
    try { if(size!==undefined) {io.ftruncateSync(fd,size);io.fsyncSync(fd);} }
    catch { error.recoveryRequired=true; }
    throw error;
  } finally { io.closeSync(fd); }
}

export function startMeter({port=8765,token=process.env.LOD_METER_TOKEN||crypto.randomBytes(24).toString('hex'),journal=dataPath('events.ndjson'),journalIO=fs}={}) {
  const m=new Meter();
  let connected=false,lastReceived=0,recoveryRequired=false;
  const server=http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'");
    const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));};
    if(req.method==='GET'&&req.url==='/api/auth'){
      if(req.headers.authorization!=='Bearer '+token)return send(401,{error:'Unauthorized'});
      return send(200,{service:'lod-meter',authenticated:true});
    }
    if(req.method==='GET'&&req.url==='/api/state')return send(200,{connected:!recoveryRequired&&connected&&Date.now()-lastReceived<5000,...m.snapshot()});
    if(req.method==='GET'&&req.url==='/api/history')return send(200,JSON.parse(fs.readFileSync(historyPath(),'utf8')));
    if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(root,'index.html')));}
    if(req.method==='POST'&&req.url==='/api/events') {
      if(req.headers.authorization!=='Bearer '+token)return send(401,{error:'Unauthorized'});
      if(req.headers.origin)return send(403,{error:'Browser writes disabled'});
      if(recoveryRequired)return send(503,{error:'Journal recovery required; stop capture and inspect the journal before restarting'});
      req.setEncoding('utf8');
      let batch,candidate;
      try {
        let body='';
        for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>1048576)return send(413,{error:'Batch too large'});}
        batch=JSON.parse(body);
        if(!Array.isArray(batch)||batch.length>500)throw Error('Expected up to 500 events');
        candidate=m.clone();
        for(const event of batch)candidate.ingest(event);
      } catch { return send(400,{error:'Invalid event batch or ordering'}); }
      // No await between staging, append and commit: requests cannot interleave here.
      // The candidate above is created only after the async body read completes.
      try { if(batch.length)appendBatch(journal,batch,journalIO); }
      catch(error) {
        recoveryRequired=true; // Fail closed even if rollback succeeded; explicit operator recovery.
        return send(503,{error:'Journal write failed; stop capture and inspect the journal before restarting'});
      }
      Object.assign(m,candidate);
      connected=true;lastReceived=Date.now();
      return send(200,{accepted:batch.length});
    }
    send(404,{error:'Not found'});
  });
  server.listen(port,'127.0.0.1');
  return {server,meter:m,token};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){startMeter();console.log('LoD Meter: http://127.0.0.1:8765');}
