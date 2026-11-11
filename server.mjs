import http from 'node:http';
import {validateIncomingEvent} from './incoming-contract.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {openJournal} from './journal.mjs';
import {recordingSnapshot,writeJsonAtomic} from './recording.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));

export async function readEventBody(chunks,limit=1048576) {
  const buffers=[];let bytes=0;
  for await(const chunk of chunks){const b=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);bytes+=b.length;if(bytes>limit)throw Object.assign(Error('Batch too large'),{code:'BODY_TOO_LARGE'});buffers.push(b);}
  // A UTF-8 character may span HTTP chunks. Never decode buffers separately:
  // Buffer-to-string coercion would silently introduce replacement characters.
  return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(buffers,bytes));
}

export function startMeter({port=8765,token=crypto.randomBytes(24).toString('hex'),journal=path.join(root,'events.ndjson'),mode='new',sessionId=null,io=fs,onFailure=()=>{}}={}) {
  const writer=openJournal(journal,{mode,sessionId,io}),m=writer.meter;
  let connected=false,lastReceived=0,incomplete=null;
  const deliveries=new Map();
  const server=http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'");
    const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));};
    if(req.method==='GET'&&req.url==='/api/state')return send(200,{connected:!incomplete&&connected&&Date.now()-lastReceived<5000,...recordingSnapshot(m.snapshot(),journal,incomplete,m.identity)});
    if(req.method==='GET'&&req.url==='/api/history'){try{const user=path.join(path.dirname(journal),'saved-history.json');return send(200,JSON.parse(fs.readFileSync(fs.existsSync(user)?user:path.join(root,'saved-history.json'),'utf8')));}catch{return send(500,{error:'Saved history unavailable; source file preserved'});}}
    if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(root,'index.html')));}
    if(req.method==='POST'&&req.url==='/api/events'){
      if(req.headers.authorization!=='Bearer '+token)return send(401,{error:'Unauthorized'});
      if(req.headers.origin)return send(403,{error:'Browser writes disabled'});
      if(incomplete)return send(503,{error:incomplete,incomplete:true});
      try {
        const body=await readEventBody(req);
        const batch=JSON.parse(body);if(!Array.isArray(batch)||batch.length>500)throw Error('Expected up to 500 events');
        for(const event of batch)validateIncomingEvent(event);
        if(sessionId&&batch.some(e=>e?.sessionId!==sessionId))throw Error('Journal session mismatch');
        const deliveryId=req.headers['x-lod-delivery-id'];let signature;
        if(deliveryId){
          if(!sessionId||typeof deliveryId!=='string'||deliveryId.length>128||!deliveryId.startsWith(sessionId+':delivery:'))return send(409,{error:'Delivery session mismatch'});
          signature=crypto.createHash('sha256').update(body).digest('hex');const old=deliveries.get(deliveryId);
          if(old){if(old.signature!==signature)return send(409,{error:'Conflicting delivery identity'});return send(200,old.receipt);}
          if(deliveries.size>=100000)return send(413,{error:'Delivery identity limit'});
        }
        writer.append(batch);connected=true;lastReceived=Date.now();
        const receipt={accepted:batch.length,sessionId:m.identity.sessionId,lastSequence:m.identity.lastSequence,...(deliveryId?{deliveryId}:{})};
        if(deliveryId)deliveries.set(deliveryId,{signature,receipt});
        return send(200,receipt);
      }catch(error){
        if(error.code==='BODY_TOO_LARGE')return send(413,{error:error.message});
        if(writer.incomplete){
          incomplete=writer.incomplete;connected=false;
          try{writeJsonAtomic(journal+'.integrity.json',{status:'incomplete',error:incomplete});}catch{}
          onFailure(error);return send(503,{error:incomplete,incomplete:true});
        }
        return send(400,{error:error.message});
      }
    }
    send(404,{error:'Not found'});
  });
  server.once('close',()=>writer.close());server.once('error',()=>writer.close());server.listen(port,'127.0.0.1');
  return {server,meter:m,token,journal,close:()=>new Promise((resolve,reject)=>{
    server.closeAllConnections();server.close(error=>{writer.close();error&&error.code!=='ERR_SERVER_NOT_RUNNING'?reject(error):resolve();});
  })};
}
export async function deliverEvents(viewer,batch,{deliveryId}={}) {
  const response=await fetch(viewer.url+'/api/events',{method:'POST',headers:{Authorization:'Bearer '+viewer.token,'Content-Type':'application/json',...(deliveryId?{'X-LoD-Delivery-Id':deliveryId}:{})},body:JSON.stringify(batch),signal:AbortSignal.timeout(4000)});
  if(!response.ok){const error=Error('Viewer rejected delivery: '+response.status+' '+await response.text());error.terminal=[400,409,413,503].includes(response.status);throw error;}
  const receipt=await response.json();
  if(receipt.accepted!==batch.length||batch.length&&receipt.sessionId!==batch[0].sessionId||deliveryId&&receipt.deliveryId!==deliveryId)throw Object.assign(Error('Viewer receipt mismatch'),{terminal:true});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {token}=startMeter({journal:process.env.LOD_JOURNAL||path.join(root,'events.ndjson'),mode:process.env.LOD_JOURNAL_MODE||'new'});
  console.log('LoD Meter: http://127.0.0.1:8765');console.log('Capture token: '+token);
}
