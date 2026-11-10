import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {startMeter,readEventBody} from '../server.mjs';
import {replay} from '../session.mjs';
test('UTF-8 event bodies survive every byte boundary and single-byte delivery',async()=>{
 const body=JSON.stringify([{ownerBasis:'CurrentAttacker → StatOwnerHeroId',element:'雷',description:'⚡😀'}]),bytes=Buffer.from(body);
 for(let i=0;i<=bytes.length;i++)assert.equal(await readEventBody([bytes.subarray(0,i),bytes.subarray(i)]),body);
 assert.equal(await readEventBody([...bytes].map(b=>Buffer.from([b]))),body);
 await assert.rejects(readEventBody([Buffer.from([0xe2,0x86])]),/encoded data/);
 await assert.rejects(readEventBody([Buffer.from([0xff])]),/encoded data/);
 await assert.rejects(readEventBody([Buffer.from('雷雷')],5),{code:'BODY_TOO_LARGE'});
 assert.equal(await readEventBody([Buffer.from('雷雷')],6),'雷雷');
});
test('malformed UTF-8 cannot commit events or consume delivery identity',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-utf8-')),journal=path.join(dir,'events.ndjson'),{server}=startMeter({port:0,token:'test',journal,sessionId:'utf8-session'});
 try{
  await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/api/events',headers={Authorization:'Bearer test','x-lod-delivery-id':'utf8-session:delivery:1'};
  const body=Buffer.from(JSON.stringify([{kind:'damage',id:'utf8',sessionId:'utf8-session',captureSequence:1,t:0,amount:10,actual:true,ownerBasis:'→雷😀'}]));
  const invalid=Buffer.concat([body.subarray(0,body.length-2),Buffer.from([0xff]),body.subarray(body.length-2)]);
  assert.equal((await fetch(url,{method:'POST',headers,body:invalid})).status,400);assert.equal(fs.existsSync(journal),false);
  assert.equal((await fetch(url,{method:'POST',headers,body})).status,200);
  const committed=fs.readFileSync(journal,'utf8');assert.ok(committed.includes('→雷😀'));
  assert.equal((await fetch(url,{method:'POST',headers,body})).status,200);assert.equal(fs.readFileSync(journal,'utf8'),committed);
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));fs.rmSync(dir,{recursive:true,force:true});}
});
test('authenticated ingestion journals accepted batches; invalid batch leaves state untouched',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-http-test-')),journal=path.join(dir,'events.ndjson');const {server}=startMeter({port:0,token:'test',journal});
 try{
  await once(server,'listening');const url='http://127.0.0.1:'+server.address().port;
  const post=(events,token='test')=>fetch(url+'/api/events',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(events)});
  const hit={kind:'damage',id:'one',t:0,amount:100,actual:true,ownerId:'1014'};
  assert.equal((await post([hit],'wrong')).status,401);
  assert.equal((await post([hit,{...hit,id:'bad',amount:-1}])).status,400);assert.equal(fs.existsSync(journal),false);
  assert.equal((await post([hit,hit,{kind:'capability',id:'heartbeat',t:10,metric:'capture',available:true}])).status,200);
  const s=await(await fetch(url+'/api/state')).json();assert.equal(s.totalDamage,100);assert.equal(s.dps,10);assert.equal(s.connected,true);
  const r=await replay(journal);assert.equal(r.events,3);assert.equal(r.accepted,2);assert.equal(r.snapshot.totalDamage,s.totalDamage);assert.equal(r.snapshot.duration,s.duration);
  assert.equal((await post([{kind:'pause',id:'pause',t:30,paused:true},{kind:'pause',id:'pause',t:20,paused:true}])).status,200);
  const before=fs.readFileSync(journal);
  assert.equal((await post([{kind:'pause',id:'out-of-order',t:29,paused:false}])).status,400);
  assert.deepEqual(fs.readFileSync(journal),before);
  const after=await(await fetch(url+'/api/state')).json();assert.equal(after.paused,true);assert.equal(after.wallDuration,30);
  const bad=path.join(dir,'bad.ndjson');fs.writeFileSync(bad,'{}\n');await assert.rejects(replay(bad),/:1:/);
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));fs.rmSync(dir,{recursive:true,force:true});}
});
