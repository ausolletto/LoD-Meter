import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {Meter} from '../engine.mjs';
import {replay} from '../session.mjs';
import {openJournal} from '../journal.mjs';
import {recoverJournal} from '../recover.mjs';
import {recordingSnapshot} from '../recording.mjs';
const hit=(over={})=>({kind:'damage',id:'d',sessionId:'S',t:0,amount:100,actual:true,ownerId:'hero',enemyLifeId:'enemy',hitId:'hit',attackId:'attack',hitRoute:'normal',...over});
const crit=(over={})=>({kind:'crit_observation',id:'c',sessionId:'S',t:0,hitTime:0,hitId:'hit',attackId:'attack',enemyLifeId:'enemy',ownerId:'hero',route:'normal',crit:true,verified:true,basis:'synthetic native identity',...over});
const reward=(over={})=>({kind:'reward',id:'r',sessionId:'S',t:20,resource:'gold',amount:'100',actual:true,awardId:'award',...over});
const part=(over={})=>({source:'kill',amount:'100',ownerId:'reward-owner',rewardOwnerVerified:true,ownerBasis:'independent native recipient',triggerId:'kill',triggerVerified:true,verified:true,basis:'terminal call path',...over});
const attribution=(over={})=>({kind:'gold_attribution',id:'a',sessionId:'S',t:30,awardId:'award',verified:true,basis:'terminal accepted transaction',parts:[part()],...over});
const coverage=(metric='gold:all_income',over={})=>({kind:'telemetry_coverage',id:metric,sessionId:'S',t:60,from:0,through:60,metric,available:true,verified:true,basis:'synthetic exhaustive interval',...over});
const end={kind:'capability',id:'end',t:60,sessionId:'S',metric:'capture',available:false};
const run=events=>{const m=new Meter();for(const e of events)m.ingest(e);return m;};
function temp(t){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-phase5-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));return dir;}
for(const route of ['normal','bonus','dot','summon','skill'])test('crit identity for verified '+route+' annotates, never adds damage',()=>{
 const m=run([hit({hitRoute:route}),crit({route}),end]),s=m.snapshot();assert.equal(s.totalDamage,100);assert.equal(s.telemetry.crit.rows[0].critDamage,100);assert.equal(s.telemetry.crit.rows[0].critRate,1);assert.equal(s.telemetry.crit.rows[0].correlatedHits,1);
});
test('unknown critical flags are unavailable, never zero measured crits',()=>{
 const s=run([hit(),end]).snapshot();assert.equal(s.telemetry.crit.rows[0].coverage,'unavailable');assert.equal(s.telemetry.crit.rows[0].knownHitRate,null);assert.match(s.diagnostics.warnings.join(' '),/does not mean zero/);
});
test('noncritical, critical and unsupported hits use known denominator',()=>{
 const s=run([hit(),crit(),hit({id:'d2',hitId:'h2',amount:200}),crit({id:'c2',hitId:'h2',crit:false}),hit({id:'d3',hitId:'h3'}),end]).snapshot();const r=s.telemetry.crit.rows[0];assert.equal(r.knownHits,2);assert.equal(r.critHits,1);assert.equal(r.knownHitRate,.5);assert.equal(r.critRate,null);assert.equal(r.coverage,'partial');assert.equal(s.totalDamage,400);
});
test('delayed/out of order crit and legacy flags are not counted twice',()=>{
 for(const events of [[crit(),hit()],[hit({crit:true}),crit()]]){const r=run([...events,end]).snapshot().telemetry.crit.rows[0];assert.equal(r.knownHits,1);assert.equal(r.critHits,1);}
});
test('same evidence and damage delivery deduplicate; conflicting annotation fails closed',()=>{
 const m=run([hit(),crit()]);assert.equal(m.ingest(hit()),false);assert.equal(m.ingest(crit()),false);m.ingest(crit({id:'duplicate'}));assert.equal(m.snapshot().telemetry.crit.rows[0].knownHits,1);assert.throws(()=>m.ingest(crit({id:'conflict',crit:false})),/Conflicting/);assert.equal(m.snapshot().totalDamage,100);
});
for(const change of [{attackId:'wrong'},{ownerId:'wrong'},{enemyLifeId:'reused'},{route:'bonus'},{hitTime:1,t:1}])test('crit rejects mismatched '+Object.keys(change)[0]+' before changing totals',()=>{
 const m=run([crit(change)]);assert.throws(()=>m.ingest(hit()),/provenance/);assert.equal(m.snapshot().totalDamage,0);
});
test('separate sessions reject cross-session annotations and isolate reused enemy IDs',()=>{
 const a=run([hit(),crit()]);assert.throws(()=>a.ingest(crit({sessionId:'other',id:'other'})),/session/i);const b=run([hit({sessionId:'other'}),crit({sessionId:'other',crit:false})]);assert.equal(b.snapshot().telemetry.crit.rows[0].critHits,0);assert.equal(a.snapshot().telemetry.crit.rows[0].critHits,1);
});
test('Gold ownership is independent of lethal attacker and proc checks',()=>{
 const s=run([hit(),{kind:'death',id:'death',sessionId:'S',t:1,enemyLifeId:'enemy',ownerId:'hero',creditConfirmed:true},reward(),attribution(),end]).snapshot();assert.equal(s.telemetry.gold.heroes[0].ownerId,'reward-owner');assert.equal(s.telemetry.gold.perMinute,null);assert.equal(s.riftProfit.available,false);
});
test('Gold modifier context cannot create money or establish coverage',()=>{
 const m=run([{kind:'gold_modifier',id:'mod',sessionId:'S',t:0,scope:'owner',ownerId:'hero',modifier:'basic_attack_flat',value:'1000',verified:true,basis:'native stat read'},end]);assert.equal(m.snapshot().telemetry.gold.observedExact,null);assert.equal(m.snapshot().telemetry.gold.modifiers.length,1);
});
test('Int64 amounts and cumulative totals beyond Int64 remain exact',()=>{
 const max='9223372036854775807',s=run([hit(),reward({amount:max}),reward({id:'r2',awardId:'award2',amount:max}),end,coverage()]).snapshot();assert.equal(s.telemetry.gold.totalExact,'18446744073709551614');assert.equal(s.telemetry.gold.perMinute.decimal,'18446744073709551614');assert.equal(s.farming.rows[0].recordedTotalExact,s.telemetry.gold.totalExact);assert.throws(()=>run([reward({amount:'9223372036854775808'})]),/overflow/);
});
test('credited Basic Attack Gold needs trigger and independent owner evidence',()=>{
 const p=part({source:'basic_attack'});assert.throws(()=>run([attribution({parts:[{...p,triggerVerified:false}]})]),/trigger/);assert.throws(()=>run([attribution({parts:[{...p,rewardOwnerVerified:false}]})]),/ownership/);const s=run([hit(),reward(),attribution({parts:[p]}),end,coverage(),coverage('gold:basic_attack')]).snapshot();assert.equal(s.telemetry.gold.sources.find(r=>r.source==='basic_attack').totalExact,'100');
});
test('deferred Gold counts only terminal commit; residual ownership remains unknown',()=>{
 const m=run([hit(),attribution({parts:[part({amount:'40',generatedAt:1})]})]);assert.equal(m.snapshot().telemetry.gold.observedExact,null);assert.equal(m.snapshot().telemetry.gold.pendingAttributions,1);m.ingest(reward());const s=m.snapshot();assert.equal(s.telemetry.gold.observedExact,'100');assert.equal(s.telemetry.gold.sources.find(r=>r.source==='unknown').observedExact,'60');assert.equal(s.telemetry.gold.heroes.find(r=>r.ownerId===null).observedExact,'60');
});
test('over-allocation and conflicting accepted transactions reject atomically',()=>{
 const m=run([attribution({parts:[part({amount:'101'})]})]);assert.throws(()=>m.ingest(reward()),/exceed/);assert.equal(m.snapshot().telemetry.gold.observedExact,null);const n=run([reward()]);assert.throws(()=>n.ingest(reward({id:'another',amount:'101'})),/Conflicting/);assert.equal(n.snapshot().telemetry.gold.observedExact,'100');
});
test('duplicate callbacks and attribution partitions cannot double-count',()=>{
 const m=run([reward(),attribution()]);m.ingest(reward({id:'duplicate'}));m.ingest(attribution({id:'duplicate-a'}));assert.equal(m.snapshot().telemetry.gold.observedExact,'100');assert.equal(m.snapshot().telemetry.gold.heroes[0].observedExact,'100');
});
test('covered zero differs from missing observations; gaps and loss invalidate rates',()=>{
 assert.equal(run([hit(),end]).snapshot().telemetry.gold.observedExact,null);assert.equal(run([hit(),end,coverage()]).snapshot().telemetry.gold.totalExact,'0');
 for(const fault of [coverage('gold:all_income',{id:'gap',from:20,through:21,available:false}),{kind:'loss',id:'loss',t:60,count:1}]){const s=run([hit(),reward(),end,coverage(),fault]).snapshot();assert.equal(s.telemetry.gold.perMinute,null);}
});
test('mining and Demon Tower rewards stay distinct; unknown remains explicit',()=>{
 const s=run([reward(),attribution({parts:[part({source:'mining',amount:'30',ownerId:null}),part({source:'demon_tower',amount:'20',ownerId:null})]})]).snapshot();assert.deepEqual(s.telemetry.gold.sources.filter(r=>['mining','demon_tower','unknown'].includes(r.source)).map(r=>r.observedExact),['30','20','50']);
});
test('pauses reduce active time; source-specific rates need source coverage',()=>{
 const s=run([hit(),reward(),attribution(),{kind:'pause',t:20,paused:true},{kind:'pause',t:50,paused:false},end,coverage()]).snapshot();assert.equal(s.telemetry.gold.perMinute.decimal,'200');assert.equal(s.telemetry.gold.sources.find(r=>r.source==='kill').perMinute,null);
});
test('Diamond transactions and Rift totals remain independent',()=>{
 const s=run([reward({resource:'diamonds'}),end]).snapshot();assert.equal(s.telemetry.gold.observedExact,null);assert.equal(s.farming.rows.find(r=>r.resource==='diamonds').recordedTotalExact,'100');assert.equal(s.riftProfit.available,false);
});
test('journal preflight rejects invalid correlations before writing any batch bytes',t=>{
 const file=path.join(temp(t),'journal'),w=openJournal(file);w.append([end]);const before=fs.readFileSync(file);assert.throws(()=>w.append([hit(),crit({ownerId:'wrong'})]),/provenance/);assert.deepEqual(fs.readFileSync(file),before);assert.equal(w.meter.snapshot().totalDamage,0);w.close();
});
test('journal restart/repeated batches match live and replay; tail recovery preserves source',async t=>{
 const dir=temp(t),file=path.join(dir,'journal'),recovered=path.join(dir,'recovered');const events=[hit(),crit(),reward(),attribution(),end,coverage(),coverage('gold:kill')];let w=openJournal(file);w.append(events.slice(0,3));w.close();w=openJournal(file,{mode:'resume'});w.append(events);const live=w.meter.snapshot();w.close();assert.deepEqual((await replay(file)).snapshot.telemetry,live.telemetry);
 const damaged=fs.readFileSync(file,'utf8')+'{"kind":';fs.appendFileSync(file,'{"kind":');recoverJournal(file,recovered);assert.equal(fs.readFileSync(file,'utf8'),damaged);const r=await replay(recovered);assert.equal(r.snapshot.telemetry.gold.observedExact,'100');assert.equal(r.snapshot.telemetry.gold.perMinute,null);assert.equal(r.snapshot.capture.complete,false);
});
test('failed manifest invalidates crit all-hit rate and Gold rates, preserving known subtotals',t=>{
 const file=path.join(temp(t),'recording');fs.writeFileSync(file+'.session.json',JSON.stringify({schemaVersion:2,status:'fatal',complete:false,sessionId:'S'}));const s=recordingSnapshot(run([hit(),crit(),reward(),end,coverage()]).snapshot(),file);assert.equal(s.telemetry.gold.perMinute,null);assert.equal(s.telemetry.crit.rows[0].critRate,null);assert.equal(s.telemetry.crit.rows[0].critHits,1);assert.match(s.diagnostics.warnings[0],/incomplete/);
});
test('packaged synthetic fixture has exact Gold and deterministic crit data',async()=>{
 const r=await replay(new URL('../samples/phase5-synthetic.ndjson',import.meta.url));assert.equal(r.snapshot.telemetry.gold.observedExact,'9007199254740993');assert.equal(r.snapshot.telemetry.crit.rows[0].critHits,1);
});
test('late sidecar arrival cannot extend combat time or reduce DPS',()=>{
 const m=run([hit(),end]),before=m.snapshot();m.ingest(crit({t:100}));assert.equal(m.snapshot().dps,before.dps);assert.equal(m.snapshot().duration,before.duration);
});
test('global IDs cannot alias a telemetry event to damage, directly or in batches',()=>{
 for(const events of [[hit(),crit({id:'d'})],[crit(),hit({id:'c'})]]){const m=new Meter();assert.throws(()=>m.checkBatch(events),/global/);m.ingest(events[0]);assert.throws(()=>m.ingest(events[1]),/global/);}
});
test('caller mutation cannot alter accepted telemetry or its replay meaning',()=>{
 const d=hit(),c=crit(),r=reward(),a=attribution(),m=run([d,c,r,a,end]);const before=m.snapshot().telemetry;d.amount=9;c.crit=false;r.amount='9';a.parts[0].amount='9';assert.deepEqual(m.snapshot().telemetry,before);
});
test('unmatched telemetry prevents full coverage claims',()=>{
 const s=run([hit(),crit(),crit({id:'pending',hitId:'unseen'}),attribution(),end,coverage()]).snapshot();assert.equal(s.telemetry.gold.totalExact,null);assert.equal(s.telemetry.crit.rows[0].critRate,null);
});
