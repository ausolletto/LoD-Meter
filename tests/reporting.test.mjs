import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {Meter} from '../engine.mjs';
const hit=(id,amount,source,element='冰')=>({kind:'damage',id,t:10,actual:true,ownerId:'1014',source,element,amount});

test('reference-style damage rows conserve totals across sources and elements',()=>{
 const m=new Meter();m.ingest({kind:'capability',t:0,metric:'capture',available:true});m.ingest({...hit('a',100,'normal'),crit:true});m.ingest(hit('b',50,'normal','火'));m.ingest(hit('c',50,'summon'));m.ingest({...hit('d',100,'unknown'),ownerId:null});
 const s=m.snapshot(),u=s.units.find(u=>u.id==='1014');assert.equal(s.totalDamage,300);assert.equal(u.damageShare,2/3);assert.equal(u.averageHit,200/3);
 assert.equal(u.sources.reduce((n,r)=>n+r.damage,0),u.damage);assert.equal(u.elements.reduce((n,r)=>n+r.damage,0),u.damage);
 const normal=u.sources.find(r=>r.key==='normal');assert.equal(normal.label,'Basic attacks');assert.equal(normal.hits,2);assert.equal(normal.averageHit,75);assert.equal(normal.dps,15);assert.equal(normal.unitShare,0.75);assert.equal(normal.critRate,1);
 assert.equal(u.sources.find(r=>r.key==='summon').critRate,null);assert.equal(s.units.find(u=>u.id==='unattributed').sources[0].label,'Unclassified source');
});
test('proc checks and damage calls never manufacture control landing percentages',()=>{
 const m=new Meter();m.ingest({kind:'capability',t:0,metric:'capture',available:true});m.ingest({kind:'proc',id:'p',t:60,ownerId:'1014',proc:'Core',stage:'attempt',count:20});m.ingest({kind:'proc',id:'a',t:60,ownerId:'1014',proc:'Core',stage:'activation',activationConfirmed:true,count:5});
 const s=m.snapshot();assert.equal(s.procReports[0].checks,20);assert.equal(s.procReports[0].damageCalls,5);assert.equal(s.procReports[0].callsPerMinute,5);assert.equal(s.procReports[0].landingRate,null);assert.deepEqual(s.controlReports,[]);
});
test('verified CC outcomes, immunity, duplicates and unknown outcomes stay distinct',()=>{
 const m=new Meter();m.ingest({kind:'capability',t:0,metric:'capture',available:true});
 const event={kind:'control',t:60,ownerId:'1014',effect:'Freeze',attemptConfirmed:true};
 m.ingest({...event,id:'yes',outcome:'landed',count:3});m.ingest({...event,id:'yes',outcome:'landed',count:3});m.ingest({...event,id:'no',outcome:'immune'});
 let r=m.snapshot().controlReports[0];assert.equal(r.attempts,4);assert.equal(r.landingRate,0.75);assert.equal(r.immunityRate,0.25);assert.equal(r.attemptsPerMinute,4);
 m.ingest({...event,id:'unknown',outcome:'unknown'});r=m.snapshot().controlReports[0];assert.equal(r.attempts,5);assert.equal(r.landingRate,null);assert.equal(r.unknown,1);
 assert.throws(()=>m.ingest({...event,id:'bad',attemptConfirmed:false,outcome:'landed'}));assert.throws(()=>m.ingest({...event,id:'bad',count:-1,outcome:'landed'}));assert.equal(m.snapshot().totalDamage,0);
});
test('defense remains unavailable in older captures; latest valid observation wins',()=>{
 const m=new Meter();assert.equal(m.snapshot().defense,null);
 const e={kind:'defense',t:10,generalPoints:100,bossPoints:100,meleePoints:0,rangedPoints:900,generalRate:0.5,bossRate:0.5,bossCombinedRate:0.75};
 m.ingest({...e,id:'one'});m.ingest({...e,id:'older',t:9,generalPoints:0});assert.equal(m.snapshot().defense.generalPoints,100);assert.equal(m.snapshot().totalDamage,0);
 assert.throws(()=>m.ingest({...e,id:'invalid',bossRate:NaN}));assert.throws(()=>m.ingest({...e,id:'invalid',bossCombinedRate:1.1}));
});
test('optional defense sampler rejects absent bindings; combination uses two layers',()=>{
 const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL('../defense-agent.js',import.meta.url),'utf8'),c);
 assert.equal(c.createDefenseSampler({classes:new Map()}).installed,false);
 const r=c.defenseValues({generalPoints:100,bossPoints:100,rangedPoints:900,meleePoints:0},p=>Math.max(0,p)/(100+Math.max(0,p)));
 assert.equal(r.bossCombinedRate,0.75);assert.equal(r.generalRate,0.5);assert.throws(()=>c.defenseValues({generalPoints:NaN},p=>0));
});
test('installed recovery capabilities do not manufacture zero without resource events',()=>{
 const m=new Meter();m.ingest({kind:'capability',t:0,metric:'hp_recovery',available:true});m.ingest({kind:'capability',t:0,metric:'mp_recovery',available:true});m.ingest(hit('a',1,'normal'));
 assert.equal(m.snapshot().hpRestored,null);assert.equal(m.snapshot().mpRestored,null);assert.equal(m.snapshot().units[0].hp,null);
 m.ingest({kind:'recovery',t:11,resource:'hp',amount:0});assert.equal(m.snapshot().hpRestored,0);assert.equal(m.snapshot().mpRestored,null);
});
