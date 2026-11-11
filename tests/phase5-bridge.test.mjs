import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {ObservationBridge} from '../research/phase5/observation-bridge.mjs';
import {Meter} from '../engine.mjs';
const args={targetLife:'enemy',ownerId:'hero',critical:true,attackId:'attack',route:'normal',provenanceVerified:true,basis:'SYNTHETIC verified native frame'};
const damage={kind:'damage',id:'d',sessionId:'S',t:1,enemyLifeId:'enemy',ownerId:'hero',amount:100,actual:true};
test('new bridge is disabled by default and never loaded by production capture',()=>{
 const b=new ObservationBridge({sessionId:'S'});assert.equal(b.beginPrepared(1,args),null);assert.equal(b.acceptedGold({transactionId:'tx',accepted:'100',path:'stackable-return',commitConfirmed:true,t:1}),null);
 for(const file of ['capture.mjs','live-agent.js'])assert.doesNotMatch(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'),/ObservationBridge|observation-bridge/);
});
test('native-frame correlation publishes one sidecar, preserving actual damage',()=>{
 const b=new ObservationBridge({sessionId:'S',approved:true}),f=b.beginPrepared(1,args),r=b.correlateDamage(1,damage,f),m=new Meter();m.ingest(r.damage);m.ingest(r.observations[0]);assert.equal(m.snapshot().totalDamage,100);assert.equal(m.snapshot().telemetry.crit.rows[0].critDamage,100);assert.equal(b.correlateDamage(1,damage,f).observations.length,0);b.endPrepared(1,f);
});
test('thread, nested frame, reused target and conflicting owner cannot steal crit evidence',()=>{
 const b=new ObservationBridge({sessionId:'S',approved:true}),outer=b.beginPrepared(1,args),inner=b.beginPrepared(1,{...args,attackId:'inner'});
 for(const [thread,e,frame] of [[2,damage,inner],[1,damage,outer],[1,{...damage,enemyLifeId:'reused'},inner],[1,{...damage,ownerId:'other'},inner]])assert.equal(b.correlateDamage(thread,e,frame).observations.length,0);
 assert.throws(()=>b.endPrepared(1,outer),/stack/);b.endPrepared(1,inner);b.endPrepared(1,outer);b.reset();assert.equal(b.beginPrepared(1,args),null);
});
test('unverified route and source are not inferred from damage magnitude',()=>{
 const b=new ObservationBridge({sessionId:'S',approved:true});assert.equal(b.beginPrepared(1,{...args,provenanceVerified:false}),null);assert.equal(b.beginPrepared(1,{...args,critical:undefined}),null);
});
test('terminal adapter rejects pending rewards, excludes rejected returns, and deduplicates exact callbacks',()=>{
 const b=new ObservationBridge({sessionId:'S',approved:true}),a={transactionId:'native-call-1',accepted:'9223372036854775807',t:1,path:'deferred-gold-setter'};
 assert.equal(b.acceptedGold(a),null);assert.equal(b.acceptedGold({...a,commitConfirmed:true,accepted:'0'}),null);
 const v={...a,transactionId:'native-call-2',commitConfirmed:true};assert.equal(b.acceptedGold(v).amount,a.accepted);assert.equal(b.acceptedGold(v),null);assert.throws(()=>b.acceptedGold({...v,accepted:'1'}),/Conflicting/);
});
test('distinct normal-attack Gold call sites classify source without assuming attacker owns award',()=>{
 const b=new ObservationBridge({sessionId:'S',approved:true}),r=b.acceptedGold({transactionId:'tx',accepted:'51',t:1,path:'stackable-return',commitConfirmed:true});
 assert.equal(b.attributeGold(r,{terminalAwardId:r.awardId,wrapperReturnRva:'0x542536',triggerId:'attack'}),null);
 for(const [site,source] of [['0x541dbd','kill'],['0x542536','basic_attack'],['0x57cb13','kill']]){const a=b.attributeGold(r,{terminalAwardId:r.awardId,wrapperReturnRva:site,triggerId:'trigger',callChainVerified:true});assert.equal(a.parts[0].source,source);assert.equal(a.parts[0].ownerId,null);assert.equal(a.parts[0].amount,'51');}
 assert.equal(b.attributeGold(r,{terminalAwardId:'other',wrapperReturnRva:'0x542536',triggerId:'attack',callChainVerified:true}),null);
});
