import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {Meter} from '../engine.mjs';
import {startMeter} from '../server.mjs';
import {replay} from '../session.mjs';
import {validateIncomingEvent} from '../incoming-contract.mjs';
const hit=(extra={})=>({kind:'damage',id:'synthetic-hit',t:1,amount:10,actual:true,ownerId:'h',...extra});
test('PR5 dynamic telemetry keys survive aggregation, JSON and file replay',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-key-')),file=path.join(dir,'recording.ndjson');
 const events=[hit({element:'__proto__',source:'constructor'}),hit({id:'second',t:2,element:'__proto__',source:'constructor'})];
 const m=new Meter();events.forEach(e=>m.ingest(e));const row=m.snapshot().units[0];assert.equal(row.byElement.__proto__,20);assert.equal(row.bySource.constructor,20);assert.equal(Object.getPrototypeOf(row.byElement),Object.prototype);assert.equal({}.polluted,undefined);
 fs.writeFileSync(file,events.map(e=>JSON.stringify(e)).join('\n')+'\n');const r=await replay(file);assert.deepEqual(JSON.parse(JSON.stringify(r.snapshot.units)),JSON.parse(JSON.stringify(m.snapshot().units)));
});
test('PR5 new-delivery validation rejects malformed fields without imposing mandatory historical IDs',()=>{
 validateIncomingEvent(hit({id:undefined,crit:null}));validateIncomingEvent({kind:'reward',resource:'gold',amount:'9007199254740993',t:1});
 for(const extra of [{ownerId:4},{source:{}},{crit:'yes'},{overkill:-1},{id:''}])assert.throws(()=>validateIncomingEvent(hit(extra)));
 // Existing replay contract still treats old nonboolean crit as unavailable.
 const m=new Meter();m.ingest(hit({id:undefined,crit:'legacy-unknown'}));assert.equal(m.snapshot().units[0].critRate,null);
});
test('PR5 malformed retry is rejected before HTTP dedup and leaves journal/state intact',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-retry-')),journal=path.join(dir,'journal.ndjson');const s=startMeter({port:0,token:'synthetic-test-token',journal});await once(s.server,'listening');
 try{const url='http://127.0.0.1:'+s.server.address().port;const post=e=>fetch(url+'/api/events',{method:'POST',headers:{Authorization:'Bearer synthetic-test-token'},body:JSON.stringify([e])});assert.equal((await post(hit())).status,200);const before=fs.readFileSync(journal);assert.equal((await post(hit({crit:'invalid'}))).status,400);assert.deepEqual(fs.readFileSync(journal),before);assert.equal(s.meter.snapshot().totalDamage,10);}finally{await s.close();}
});
test('PR5 user history is loaded from the data directory and malformed history stays untouched',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-history-')),history=path.join(dir,'saved-history.json');const content=JSON.stringify({battles:[{displayTitle:'Synthetic user history'}]});fs.writeFileSync(history,content);const s=startMeter({port:0,token:'synthetic-test-token',journal:path.join(dir,'journal.ndjson')});await once(s.server,'listening');
 try{const url='http://127.0.0.1:'+s.server.address().port+'/api/history';assert.equal((await(await fetch(url)).json()).battles[0].displayTitle,'Synthetic user history');fs.writeFileSync(history,'invalid');assert.equal((await fetch(url)).status,500);assert.equal(fs.readFileSync(history,'utf8'),'invalid');}finally{await s.close();}
});
