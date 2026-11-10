// Offline HTTP transport validation. Never imports Frida or alters input files.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {once} from 'node:events';
import {startMeter} from '../server.mjs';
import {compareJournalBytes} from '../journal.mjs';
const [input,output]=process.argv.slice(2);
if(!input||!output)throw Error('Usage: validate-transport-replay.mjs INPUT_NDJSON NEW_OUTPUT_DIRECTORY');
if(fs.existsSync(output))throw Error('Output exists; originals must be preserved');
const bytes=fs.readFileSync(input),records=new TextDecoder('utf-8',{fatal:true}).decode(bytes).trimEnd().split('\n').map(JSON.parse);
if(bytes.at(-1)!==10||!records.length)throw Error('Complete nonempty input required');
const sessionId=records[0].sessionId;
if(!sessionId||records.some(e=>e.sessionId!==sessionId))throw Error('Single explicit session required');
fs.mkdirSync(output);const journal=path.join(output,'derived-transport.ndjson');
const viewer=startMeter({port:0,journal,sessionId});await once(viewer.server,'listening');
let deliveries=0,retries=0;
try{
 for(let start=0;start<records.length;start+=500){
  const batch=records.slice(start,start+500),body=Buffer.from(JSON.stringify(batch)),deliveryId=sessionId+':delivery:'+ ++deliveries;
  const post=async split=>new Promise((resolve,reject)=>{
   const req=http.request({host:'127.0.0.1',port:viewer.server.address().port,path:'/api/events',method:'POST',headers:{Authorization:'Bearer '+viewer.token,'X-LoD-Delivery-Id':deliveryId}},res=>{let result='';res.setEncoding('utf8');res.on('data',c=>result+=c);res.on('end',()=>res.statusCode===200?resolve():reject(Error(res.statusCode+': '+result)));});
   req.on('error',reject);req.setTimeout(10000,()=>req.destroy(Error('Offline request timeout')));
   // Deliberately split inside a multibyte scalar, then retry with different framing.
   const at=split?body.findIndex(b=>b>=0xc2): -1;
   if(at>=0){req.write(body.subarray(0,at+1));setTimeout(()=>req.end(body.subarray(at+1)),1);}else req.end(body);
  });
  await post(true);await post(false);retries++;
 }
}finally{await viewer.close();}
const proof=compareJournalBytes(input,journal);
if(!fs.readFileSync(input).equals(bytes))throw Error('Input changed during validation');
const result={offlineOnly:true,originalModified:false,events:records.length,deliveries,retries,...proof};
fs.writeFileSync(path.join(output,'transport-validation.json'),JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(result,null,2));if(!proof.byteIdentical)process.exitCode=1;
