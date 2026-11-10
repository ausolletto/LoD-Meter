import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {Meter} from '../engine.mjs';
import {replay} from '../session.mjs';
import {startMeter} from '../server.mjs';
const tick=(t,id='tick-'+t)=>({kind:'capability',id,t,metric:'capture',available:true});
const reward=(id,t,resource,amount,extra={})=>({kind:'reward',id,t,resource,amount,actual:true,awardId:id,...extra});
const row=(m,r='gold',end)=>m.snapshot(end).farming.rows.find(x=>x.resource===r);

test('unsupported rewards remain null, supported zero is distinct and warmup rates use observed time',()=>{
 const m=new Meter();m.ingest(tick(0));m.ingest(tick(30));
 for(const r of m.snapshot().farming.rows){assert.equal(r.available,false);assert.equal(r.total,null);assert.equal(r.perMinute,null);assert.equal(r.windows[60].total,null);assert.equal(r.perHour,null);}
 m.ingest({kind:'capability',t:30,metric:'reward_gold',available:true});assert.equal(row(m).total,0);assert.equal(row(m).perMinute,null);
 m.ingest(tick(60));assert.equal(row(m).perMinute,0);assert.equal(row(m).windows[60].observedSeconds,30);
 m.ingest(reward('a',60,'gold',15));assert.equal(row(m).perMinute,30);assert.equal(row(m).windows[60].perHour,1800);assert.equal(row(m,'diamonds').total,null);
});
test('session, rolling one/five-minute rates and all hourly projections use exact half-open windows',()=>{
 const m=new Meter();m.ingest(tick(0));m.ingest(reward('old',0,'gold',600));m.ingest(reward('mid',60,'gold',60));m.ingest(reward('recent',300,'gold',300));m.ingest(tick(360));
 let r=row(m);assert.equal(r.total,960);assert.equal(r.perMinute,160);assert.equal(r.perHour,9600);
 assert.equal(r.windows[60].total,0);assert.equal(r.windows[300].total,300);assert.equal(r.windows[300].perMinute,60);assert.equal(r.windows[300].perHour,3600);
 m.ingest(reward('now',360,'gold',60));r=row(m);assert.equal(r.windows[60].perMinute,60);assert.equal(r.windows[300].perMinute,72);
 m.ingest(tick(700));assert.equal(row(m).windows[60].perMinute,0);assert.equal(row(m).windows[300].perMinute,0);
});
test('award identity and event IDs deduplicate nested delivery and independent resources stay separate',()=>{
 const m=new Meter();m.ingest(tick(0));const e=reward('terminal',10,'gold',20,{sessionId:'game-1'});m.ingest(e);
 assert.equal(m.ingest(e),false);assert.equal(m.ingest({...e,id:'outer-callback',t:99}),false);
 m.ingest({...e,id:'diamond',resource:'diamonds',amount:2});m.ingest({...e,id:'exp',resource:'exp',amount:50});m.ingest(tick(60));
 assert.equal(row(m).total,20);assert.equal(row(m,'diamonds').total,2);assert.equal(row(m,'exp').total,50);assert.equal(m.snapshot().rewards.gold,20);
 assert.equal(m.farmingEvents.length,3);assert.equal(m.snapshot().diamondsPerMinute,2);
});
test('requested amounts, spending, malformed transaction/source evidence never enter accounting',()=>{
 const m=new Meter();m.ingest(tick(0));
 for(const bad of [reward('x',1,'gold',-1),reward('x',1,'gold',Number.MAX_SAFE_INTEGER+1),reward('x',1,'gold',1,{actual:false}),reward('x',1,'gold',1,{awardId:''}),reward('x',1,'gold',1,{id:undefined}),reward('x',1,'gold',1,{sourceVerified:true,rewardSource:'rift_boss'}),reward('x',1,'gold',1,{rewardSource:'inventory-delta'})])assert.throws(()=>m.ingest(bad));
 assert.equal(m.snapshot().rewards.gold,0);assert.equal(row(m).total,null);assert.equal(m.ingest(reward('x',2,'gold',1)),true);
});
test('only explicit native evidence classifies combat, Rift, Treasure and other sources',()=>{
 const m=new Meter();m.ingest({kind:'encounter',id:'enc',t:0,phase:'start',encounterId:'rift-looking-name',encounterType:'rift'});
 for(const [i,source] of ['combat','rift_boss','treasure_realm','other'].entries())m.ingest(reward('source-'+i,i+1,'diamonds',i+1,{rewardSource:source,sourceVerified:true,sourceBasis:'synthetic confirmed terminal caller '+source}));
 m.ingest(reward('unknown',5,'diamonds',10,{source:'Rift boss',rewardSource:'rift_boss',sourceVerified:false}));m.ingest(tick(60));
 const r=row(m,'diamonds');assert.equal(r.total,20);assert.deepEqual(r.sources.map(s=>s.total),[1,2,3,4,10]);assert.equal(r.sources.reduce((n,s)=>n+s.total,0),r.total);
 m.ingest({kind:'encounter',id:'end',t:70,phase:'end',encounterId:'rift-looking-name'});m.ingest(reward('delayed',80,'diamonds',1));
 assert.equal(m.snapshot().farming.encounters.find(e=>e.encounterId===null).totals.diamonds,1);assert.equal(row(m,'diamonds').sources[4].total,11);
});
test('explicit pauses freeze active-time windows; idle heartbeats decay them after resume',()=>{
 const m=new Meter();m.ingest(tick(0));m.ingest(reward('g',10,'gold',60));m.ingest({kind:'pause',id:'pause',t:20,paused:true});m.ingest(tick(320));
 assert.equal(row(m).perMinute,180);assert.equal(row(m).windows[60].perMinute,180);assert.equal(m.snapshot().farming.paused,true);
 m.ingest({kind:'pause',id:'resume',t:320,paused:false});m.ingest(tick(360));assert.equal(row(m).observedSeconds,60);assert.equal(row(m).windows[60].perMinute,60);
 m.ingest(tick(370));assert.equal(row(m).windows[60].perMinute,0);assert.equal(row(m).total,60);
});
test('session identity rejects restarts in the same meter; a new recording starts clean; encounters do not reset totals',()=>{
 const m=new Meter();m.ingest(tick(100));m.ingest(reward('a',110,'gold',10,{sessionId:'one'}));
 const before=m.snapshot();assert.throws(()=>m.ingest(reward('b',1,'gold',999,{sessionId:'two'})),/new recording/);assert.deepEqual(m.snapshot(),before);
 m.ingest({kind:'encounter',t:120,phase:'start',encounterId:'next'});m.ingest(reward('c',125,'gold',5,{sessionId:'one'}));assert.equal(row(m).total,15);
 const restarted=new Meter();restarted.ingest(reward('a',1,'gold',2,{sessionId:'two'}));assert.equal(row(restarted).total,2);
});
test('lost events and coverage interruptions retain observed totals but suppress projections',()=>{
 const m=new Meter();m.ingest({kind:'capability',t:0,metric:'reward_gold',available:true});m.ingest(reward('g',10,'gold',10));m.ingest({kind:'capability',t:20,metric:'reward_gold',available:false});
 assert.equal(row(m).total,null);assert.equal(row(m).recordedTotal,10);assert.equal(row(m).perMinute,null);
 m.ingest({kind:'capability',t:30,metric:'reward_gold',available:true});assert.equal(row(m).total,10);assert.equal(row(m).complete,false);assert.equal(row(m).perHour,null);
 const other=new Meter();other.ingest(tick(0));other.ingest(reward('x',60,'exp',600));other.ingest({kind:'loss',t:60,count:1});assert.equal(row(other,'exp').perMinute,600);assert.equal(row(other,'exp').windows[60].perHour,null);
});
test('legacy reward schema and buffered timestamp ordering preserve accounting',()=>{
 const m=new Meter();m.ingest(tick(0));m.ingest(tick(100));m.ingest({kind:'reward',t:60,resource:'gold',amount:2.5});
 assert.equal(m.snapshot().rewards.gold,2.5);assert.equal(row(m).sources[4].total,2.5);assert.equal(row(m).perMinute,1.5);assert.equal(row(m).windows[60].perMinute,2.5);
 m.ingest({kind:'reward',id:42,t:90,resource:'gold',amount:1.25});assert.equal(row(m).total,3.75);assert.equal(m.ingest({kind:'reward',id:42,t:90,resource:'gold',amount:1.25}),false);
});
test('recorded synthetic rewards replay deterministically, including pause, source and duplicates',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-farming-'));try{
  const events=[tick(0),reward('a',10,'gold',50,{sessionId:'synthetic'}),reward('duplicate',10,'gold',50,{sessionId:'synthetic',awardId:'a'}),{kind:'pause',id:'p',t:20,paused:true},tick(60),{kind:'pause',id:'r',t:80,paused:false},reward('b',90,'exp',100,{sessionId:'synthetic',rewardSource:'treasure_realm',sourceVerified:true,sourceBasis:'synthetic-only terminal fixture'}),tick(120)];
  const file=path.join(dir,'synthetic.ndjson');fs.writeFileSync(file,events.map(JSON.stringify).join('\n')+'\n');const bytes=fs.readFileSync(file);const m=new Meter();events.forEach(e=>m.ingest(e));
  const a=await replay(file),b=await replay(file);assert.deepEqual(a,b);assert.deepEqual(a.snapshot,m.snapshot());assert.deepEqual(fs.readFileSync(file),bytes);assert.equal(a.accepted,events.length-1);
  const cutoff=await replay(file,{until:60});assert.equal(cutoff.snapshot.farming.paused,true);assert.equal(cutoff.snapshot.rewards.exp,0);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('HTTP farming batches reject mixed sessions before journal/state changes and replay accepted income',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-farm-http-'));const journal=path.join(dir,'events.ndjson');const {server}=startMeter({port:0,token:'synthetic-only',journal});try{
  await once(server,'listening');const url='http://127.0.0.1:'+server.address().port;const post=events=>fetch(url+'/api/events',{method:'POST',headers:{Authorization:'Bearer synthetic-only'},body:JSON.stringify(events)});
  assert.equal((await post([reward('a',0,'gold',10,{sessionId:'one'}),reward('b',1,'gold',20,{sessionId:'two'})])).status,400);assert.equal(fs.existsSync(journal),false);
  assert.equal((await post([tick(0),reward('a',20,'gold',10,{sessionId:'one'}),tick(60)])).status,200);
  const state=await(await fetch(url+'/api/state')).json();assert.deepEqual(state.farming,(await replay(journal)).snapshot.farming);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true});}
});
