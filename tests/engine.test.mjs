import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Meter} from '../engine.mjs';
const hit=(id,t,amount,ownerId)=>({kind:'damage',id,t,amount,ownerId,actual:true});
test('HP damage, attribution overlap, IDs, pooled deaths and proc counts',()=>{
 const m=new Meter();m.ingest(hit('1',0,100,'1014'));assert.equal(m.ingest(hit('1',1,100,'1014')),false);
 m.ingest(hit('2',10,50));m.ingest({kind:'buff_attribution',id:'b',t:10,amount:40,ownerId:'1014',buff:'burn'});
 for(const id of ['x','y'])m.ingest({kind:'death',id,t:10,enemyLifeId:'enemy:1',ownerId:'1014',creditConfirmed:true});
 m.ingest({kind:'death',id:'z',t:10,enemyLifeId:'enemy:2'});
 m.ingest({kind:'proc',t:10,ownerId:'1014',proc:'ice',stage:'attempt',count:8});m.ingest({kind:'proc',t:10,ownerId:'1014',proc:'ice',stage:'activation',activationConfirmed:true,count:2});
 const s=m.snapshot();assert.equal(s.totalDamage,150);assert.equal(s.dps,15);assert.equal(s.totalKills,2);assert.equal(s.unattributedKills,1);assert.equal(s.unattributedDamage,50);assert.equal(s.procs[0].attempts,8);assert.equal(s.procs[0].activations,2);
});
test('unobserved crit and recovery stay null; genuine zero restoration becomes observable',()=>{
 const m=new Meter();m.ingest(hit('1',0,100,'1014'));assert.equal(m.snapshot().units[0].critRate,null);assert.equal(m.snapshot().hpRestored,null);assert.equal(m.snapshot().mpRestored,null);
 m.ingest({kind:'recovery',t:1,amount:0,resource:'hp'});m.ingest({...hit('2',2,10,'1014'),crit:false});assert.equal(m.snapshot().hpRestored,0);assert.equal(m.snapshot().units[0].critRate,0);
});
test('explicit pauses exclude idle time, duplicate controls are ignored',()=>{
 const m=new Meter();m.ingest(hit('1',0,100));m.ingest({kind:'pause',id:'p',t:5,paused:true});m.ingest({kind:'pause',id:'p',t:6,paused:true});m.ingest({kind:'pause',t:15,paused:false});m.ingest(hit('2',20,100));const s=m.snapshot();assert.equal(s.duration,10);assert.equal(s.wallDuration,20);assert.equal(s.dps,20);
});
test('invalid events do not consume IDs or alter accounting',()=>{
 const m=new Meter();assert.throws(()=>m.ingest({...hit('1',0,100),actual:false}));assert.throws(()=>m.ingest({kind:'loss',id:'1',t:0,count:-1}));assert.equal(m.ingest(hit('1',0,100)),true);assert.equal(m.snapshot().totalDamage,100);
});
test('reward rates and encounter dimensions require captured evidence',()=>{
 const m=new Meter();m.ingest({kind:'encounter',t:0,encounterId:'rift-1',encounterType:'rift',phase:'start'});m.ingest(hit('1',60,100,'1014'));assert.equal(m.snapshot().diamondsPerMinute,null);m.ingest({kind:'reward',t:60,resource:'diamonds',amount:30});m.ingest({kind:'vitals',t:60,target:'boss',hp:500,maxHp:1000});const s=m.snapshot();assert.equal(s.diamondsPerMinute,30);assert.equal(s.damageBreakdown[0].encounterId,'rift-1');assert.equal(s.rift.bossHp,500);assert.equal(s.rift.bossKillRisk,null);
});
test('rolling kill shares retain uncredited denominator and expire by time',()=>{
 const m=new Meter();m.ingest({kind:'capability',t:0,metric:'kill_credit',available:true});m.ingest({kind:'death',t:1,enemyLifeId:'old',ownerId:'1014',creditConfirmed:true});m.ingest({kind:'death',t:950,enemyLifeId:'new',ownerId:'1014',creditConfirmed:true});m.ingest({kind:'death',t:1000,enemyLifeId:'unknown'});const s=m.snapshot();assert.equal(s.last15MinutesKills,2);assert.equal(s.last15MinutesUnattributedKills,1);assert.equal(s.units[0].sessionKillShare,2/3);assert.equal(s.units[0].last15MinutesKillShare,0.5);
});
test('observed Rift health samples support survival and depletion estimates',()=>{
 const m=new Meter();m.ingest({kind:'vitals',t:0,target:'castle',hp:100});m.ingest({kind:'vitals',t:0,target:'boss',hp:1000});m.ingest({kind:'pause',t:10,paused:true});m.ingest({kind:'pause',t:20,paused:false});m.ingest({kind:'vitals',t:60,target:'castle',hp:0});m.ingest({kind:'vitals',t:60,target:'boss',hp:500});const r=m.snapshot().rift;assert.equal(r.survivalDuration,50);assert.ok(Math.abs(r.bossTimeToKillSeconds-60)<1e-9);assert.equal(r.bossKillRisk,null);
});
