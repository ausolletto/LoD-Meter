import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {Meter} from '../engine.mjs';
import {openJournal,scanJournal} from '../journal.mjs';
import {recoverJournal} from '../recover.mjs';
import {replay} from '../session.mjs';
import {startMeter} from '../server.mjs';
import {createManifest,writeJsonAtomic} from '../recording.mjs';
import {markInterrupted} from '../mark-interrupted.mjs';

const hit=(id='one',t=0,amount=100)=>({kind:'damage',id,t,amount,actual:true});
const scoped=(e,sequence=1,sessionId='A')=>({...e,sessionId,captureSequence:sequence});
function temporary(t){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-recovery-'));t.auditClosers=[];t.after(async()=>{for(const close of t.auditClosers)await close();fs.rmSync(dir,{recursive:true,force:true});});return dir;}
async function serve(t,file,options={}){const handle=startMeter({port:0,token:'test',journal:file,...options});await once(handle.server,'listening');t.auditClosers.push(()=>handle.close());const url='http://127.0.0.1:'+handle.server.address().port;return {...handle,post:batch=>fetch(url+'/api/events',{method:'POST',headers:{Authorization:'Bearer test'},body:JSON.stringify(batch)}),state:async()=>await(await fetch(url+'/api/state')).json()};}

test('journal restart is explicit and rehydrates before accepting a repeated batch',async t=>{
 const file=path.join(temporary(t),'events.ndjson');let writer=openJournal(file);writer.append([scoped(hit())]);writer.close();
 const original=fs.readFileSync(file);assert.throws(()=>openJournal(file),/exists/);assert.deepEqual(fs.readFileSync(file),original);
 const h=await serve(t,file,{mode:'resume'}),next=scoped(hit('two',10,200),2);
 assert.equal((await h.post([scoped(hit()),next])).status,200);
 assert.equal((await h.post([scoped(hit()),next])).status,200);
 const live=await h.state(),r=await replay(file);assert.equal(live.totalDamage,300);assert.equal(live.totalDamage,r.snapshot.totalDamage);assert.equal(live.dps,r.snapshot.dps);assert.equal(r.accepted,2);
});

test('truncated and corrupt journals are never appendable; recovery preserves original bytes',async t=>{
 const dir=temporary(t),source=path.join(dir,'original.ndjson'),out=path.join(dir,'recovered.ndjson');
 const bytes=JSON.stringify(scoped(hit()))+'\n'+JSON.stringify(scoped(hit('two',10),2)).slice(0,-5);fs.writeFileSync(source,bytes);
 assert.throws(()=>openJournal(source,{mode:'resume'}),/recover to a NEW/);
 const report=recoverJournal(source,out);assert.equal(report.events,1);assert(report.unrecoveredBytes>0);assert.equal(fs.readFileSync(source,'utf8'),bytes);
 const replayed=await replay(out);assert.equal(replayed.snapshot.totalDamage,100);assert.equal(replayed.snapshot.quality.complete,false);assert.equal(replayed.snapshot.capture.status,'incomplete');
 assert.throws(()=>recoverJournal(source,out),/exists/);assert.throws(()=>recoverJournal(source,source),/NEW/);
});

test('corruption in the middle stops recovery; later valid events are not silently spliced',async t=>{
 const dir=temporary(t),source=path.join(dir,'original'),out=path.join(dir,'recovered');
 fs.writeFileSync(source,JSON.stringify(hit())+'\n{broken}\n'+JSON.stringify(hit('later',10,999))+'\n');
 const report=recoverJournal(source,out);assert.equal(report.firstProblem.line,2);assert.equal(report.events,1);assert.equal((await replay(out)).snapshot.totalDamage,100);
});

test('partial write poisons the writer and HTTP refuses every later batch',async t=>{
 const file=path.join(temporary(t),'events.ndjson');let fail=false;
 const io={...fs,writeSync(fd,buffer,offset,length){if(fail){fail=false;fs.writeSync(fd,buffer,offset,Math.min(12,length));throw Error('injected disk failure');}return fs.writeSync(fd,buffer,offset,length);}};
 const h=await serve(t,file,{io});assert.equal((await h.post([hit()])).status,200);fail=true;
 assert.equal((await h.post([hit('two',10)])).status,503);assert.equal((await h.post([hit('three',20)])).status,503);
 const state=await h.state();assert.equal(state.totalDamage,100);assert.equal(state.quality.complete,false);assert.equal(state.capture.status,'incomplete');
 await assert.rejects(replay(file),/recover to a NEW/);
});

test('fsync failure never acknowledges a batch as successful',async t=>{
 const file=path.join(temporary(t),'events');let armed=false;
 const io={...fs,fsyncSync(fd){if(armed)throw Error('injected fsync failure');return fs.fsyncSync(fd);}};
 const h=await serve(t,file,{io});armed=true;assert.equal((await h.post([hit()])).status,503);assert.equal((await h.state()).quality.complete,false);
});

test('exclusive writer prevents concurrent append and releases cleanly',t=>{
 const file=path.join(temporary(t),'events'),writer=openJournal(file);
 assert.throws(()=>openJournal(file),/EEXIST/);writer.close();writer.close();const next=openJournal(file);next.close();
});

test('unknown crashed lease is not erased; recovery writes a different journal',t=>{
 const dir=temporary(t),source=path.join(dir,'events');fs.writeFileSync(source,JSON.stringify(hit())+'\n');fs.writeFileSync(source+'.writer.lock','broken');
 assert.throws(()=>openJournal(source,{mode:'resume'}),/EEXIST/);assert.throws(()=>recoverJournal(source,path.join(dir,'new')),/Unreadable writer lease/);assert.equal(fs.readFileSync(source+'.writer.lock','utf8'),'broken');
});

test('two recordings count reused enemy lifetimes independently and reject mixing before mutation',()=>{
 const first=new Meter(),second=new Meter(),death={kind:'death',id:'death',t:1,enemyLifeId:'0x123:1:0',creditConfirmed:true,ownerId:'1014'};
 first.ingest(scoped(death,1,'A'));second.ingest(scoped(death,1,'B'));assert.equal(first.snapshot().totalKills,1);assert.equal(second.snapshot().totalKills,1);
 const before=first.snapshot();assert.throws(()=>first.ingest(scoped(death,1,'B')),/new recording/);assert.deepEqual(first.snapshot(),before);
});

test('new captures reject sequence gaps, conflicting retries, unscoped records and reused IDs',()=>{
 const m=new Meter(),e=scoped(hit());m.ingest(e);assert.equal(m.ingest({...e}),false);const before=m.snapshot();
 for(const next of [{...e,amount:2},scoped(hit('gap'),3),hit('unscoped'),scoped(hit(),2)]){assert.throws(()=>m.ingest(next));assert.deepEqual(m.snapshot(),before);}
});

test('reward and boss events from another session cannot alter a settled result',()=>{
 const events=fs.readFileSync(new URL('../samples/rift-profit-synthetic.ndjson',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);events.find(e=>e.kind==='rift_coverage').bossDamage=true;
 const m=new Meter();events.forEach(e=>m.ingest(e));const before=m.snapshot();
 for(const e of [{...hit('bad',30,600),riftMissionId:'one',targetVerified:true,targetId:'synthetic:9017',sessionId:'other'}, {kind:'reward',id:'r',t:30,actual:true,awardId:'r',resource:'diamonds',amount:'2',sessionId:'other'}]){assert.throws(()=>m.ingest(e),/new recording/);assert.deepEqual(m.snapshot(),before);}
 assert.throws(()=>m.ingest({...hit('late',30,600),riftMissionId:'one',targetVerified:true,targetId:'synthetic:9017',sessionId:events[0].sessionId}),/settlement/);assert.deepEqual(m.snapshot(),before);
});

test('Rift IDs cannot collide with combat IDs in direct or batch ingestion',()=>{
 const event=JSON.parse(fs.readFileSync(new URL('../samples/rift-profit-synthetic.ndjson',import.meta.url),'utf8').split('\n')[0]);const m=new Meter();m.ingest(hit(event.id));const before=m.snapshot();assert.throws(()=>m.ingest(event),/global event ID/);assert.throws(()=>m.checkBatch([event]),/global event ID/);assert.deepEqual(m.snapshot(),before);
});

test('large historical fractions keep exact totals and omit lossy Number projection',()=>{
 const m=new Meter();[9007199254740990,0.5].forEach((amount,i)=>m.ingest({kind:'reward',id:'r'+i,awardId:'r'+i,t:i,actual:true,resource:'gold',amount}));assert.equal(m.snapshot().rewardsExact.gold,'9007199254740990.5');assert.equal(m.snapshot().rewards.gold,null);
});

test('collector crash is incomplete even with an intact replayable journal',async t=>{
 const file=path.join(temporary(t),'capture');const manifest=createManifest(file,{sessionId:'A'});manifest.update({status:'recording'});const writer=openJournal(file);writer.append([scoped(hit())]);writer.close();
 let r=await replay(file);assert.equal(r.snapshot.totalDamage,100);assert.equal(r.snapshot.quality.complete,false);
 assert.throws(()=>markInterrupted(manifest.file,'someone-else'),/mismatch/);markInterrupted(manifest.file,'A');r=await replay(file);assert.equal(r.snapshot.capture.status,'incomplete');assert.equal(markInterrupted(manifest.file,'A').status,'incomplete');
});

test('manifest-free sequenced captures and recovered Rift rows cannot claim completeness',async t=>{
 const dir=temporary(t),file=path.join(dir,'capture');fs.writeFileSync(file,JSON.stringify(scoped(hit()))+'\n');assert.equal((await replay(file)).snapshot.quality.complete,false);
 const fixture=fs.readFileSync(new URL('../samples/rift-profit-synthetic.ndjson',import.meta.url));const rift=path.join(dir,'rift');fs.writeFileSync(rift,fixture);writeJsonAtomic(rift+'.session.json',{schemaVersion:2,status:'incomplete',complete:false});const p=(await replay(rift)).snapshot.riftProfit;
 assert.equal(p.available,false);assert.equal(p.rows[0].available,false);assert.equal(p.rows[0].netDiamonds,null);assert.equal(p.formations[0].available,false);assert.equal(p.longTerm.available,false);
});

test('legacy final records remain readable but new unterminated records require recovery',async t=>{
 const dir=temporary(t),legacy=path.join(dir,'old'),modern=path.join(dir,'new');fs.writeFileSync(legacy,JSON.stringify(hit()));assert.equal((await replay(legacy)).snapshot.totalDamage,100);
 fs.writeFileSync(modern,JSON.stringify(scoped(hit()))+'\n'+JSON.stringify(scoped(hit('two',1),2)));assert.throws(()=>scanJournal(modern),/Unterminated/);await assert.rejects(replay(modern),/Unterminated/);
 fs.writeFileSync(modern,JSON.stringify(scoped(hit())));await assert.rejects(replay(modern),/Unterminated/);
});

test('completed sessions are sealed and missing complete records invalidate manifest claims',async t=>{
 const file=path.join(temporary(t),'capture'),m=createManifest(file,{sessionId:'A'});const w=openJournal(file);w.append([scoped(hit()),scoped(hit('two',10),2)]);w.close();m.update({status:'completed',complete:true,capturedEvents:2});
 assert.equal((await replay(file)).snapshot.capture.complete,true);
 const resumed=openJournal(file,{mode:'resume'});resumed.append([scoped(hit())]);assert.throws(()=>resumed.append([scoped(hit('three',20),3)]),/sealed/);resumed.close();
 fs.writeFileSync(file,JSON.stringify(scoped(hit()))+'\n');const r=await replay(file);assert.equal(r.snapshot.capture.complete,false);assert.match(r.snapshot.capture.error,/event count mismatch/);
});

test('semantic duplicate deaths still reserve their event identities',()=>{
 const m=new Meter(),death={kind:'death',id:'first',t:0,enemyLifeId:'enemy'};m.ingest(scoped(death));assert.equal(m.ingest(scoped({...death,id:'duplicate'},2)),false);assert.throws(()=>m.ingest(scoped(hit('duplicate',10),3)),/reused/);
});

test('outside file modification poisons the writer instead of silently appending',t=>{
 const file=path.join(temporary(t),'capture'),w=openJournal(file);w.append([hit()]);fs.appendFileSync(file,'{external-corruption}');assert.throws(()=>w.append([hit('two',10)]),/outside its writer/);assert(w.incomplete);w.close();
});

test('forced termination cannot retain a successful manifest status',t=>{
 const file=path.join(temporary(t),'capture'),m=createManifest(file,{sessionId:'A'});m.update({status:'completed',complete:true,capturedEvents:0});const final=markInterrupted(m.file,'A','Desktop forcibly terminated its collector',true);assert.equal(final.status,'incomplete');assert.equal(final.complete,false);
});

test('historical failed-session metadata stays readable but cannot claim completeness',async t=>{
 const file=path.join(temporary(t),'legacy');fs.writeFileSync(file,JSON.stringify(hit())+'\n');writeJsonAtomic(file+'.session.json',{schemaVersion:1,status:'error',error:'historical collector error'});const result=await replay(file);assert.equal(result.snapshot.totalDamage,100);assert.equal(result.snapshot.quality.complete,false);assert.match(result.snapshot.capture.error,/historical collector error/);
});
