import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {StorageGuard,storagePolicy,configureProcessTemp,MiB} from '../storage-guard.mjs';
import {ResearchLifecycle,parseArguments} from '../research/phase51/observe.mjs';
import {deliverEvents,startMeter} from '../server.mjs';
import {replay} from '../session.mjs';
import {recoverJournal} from '../recover.mjs';
import {scanJournal,openJournal} from '../journal.mjs';
import {analyze} from '../research/phase51/analyze.mjs';
import {ResearchAdapter} from '../research/phase51/adapter.mjs';
import {once} from 'node:events';

const signal=()=>{const handlers=[];return {connect:f=>handlers.push(f),emit:m=>handlers.forEach(f=>f(m))};};
function folder(t){const d=fs.mkdtempSync(path.join(os.tmpdir(),'lod-storage-'));t.after(()=>fs.rmSync(d,{force:true,recursive:true}));return d;}
function events(s){return [
 {id:'hit',kind:'damage',t:1,amount:7.5,actual:true,ownerId:'1016',enemyLifeId:s+':enemy',nativeCrit:{supported:true,route:'normal',caller:'0x54174e',hpEntries:1,enemyLifeId:s+':enemy',ownerId:'1016',threadId:1,critical:true,attackId:s+':attack',basis:'synthetic pinned provenance'}},
 {id:'gold',kind:'capability',metric:'phase51_research_evidence',available:false,t:2,nativeEvidence:{kind:'stackable',item:'1',occurrenceId:s+':native:1',returnedNormally:true,requested:'9007199254740993',accepted:'9007199254740993',clamps:[{caller:'0x729792',current:'0',requested:'9007199254740993',accepted:'9007199254740993'}],chain:{caller:'0x541dbd',occurrenceId:s+':wrapper'}}}
];}
function harness(t,settings={}){
 const dataDir=folder(t),sessionId=crypto.randomUUID(),tempDir=path.join(dataDir,'temp'),fds=new Map();let writes=0,partial=false,spaceLow=false,delivered=0,initialize=0,scripts=0;
 const fault=settings.fault;
 const io={...fs,openSync:(p,...args)=>{const fd=fs.openSync(p,...args);fds.set(fd,String(p));return fd;},writeSync:(fd,b,o,n,pos)=>{
  const file=fds.get(fd)||'';
  if(fault&&file.endsWith('.ndjson')&&file.includes(fault)){
   if(partial)throw Object.assign(Error('ENOSPC injected'),{code:'ENOSPC'});
   if(++writes===(settings.failWrite??1)){partial=true;return fs.writeSync(fd,b,o,Math.min(n,17),pos);}
  }
  return fs.writeSync(fd,b,o,n,pos);
 }};
 const storage=new StorageGuard({dataDir,tempDir,sessionId,io,space:p=>({path:p,volume:1,availableBytes:spaceLow?0:20*1024*MiB})});
 const calls={attach:0,stop:0,detach:0,release:0};let instance;
 const agent={message:signal(),load:async()=>{},unload:async()=>{},exports:{start:async()=>{
  if(settings.budget)storage.written=storage.policy.maxSessionBytes;
  if(settings.lowAfterStart)spaceLow=true;
  agent.message.emit({type:'send',payload:{type:'events',events:events(sessionId)}});
  if(settings.repeat)agent.message.emit({type:'send',payload:{type:'events',events:events(sessionId)}});
  return {};
 },stop:async()=>{calls.stop++;return true;}}};
 const probe={message:signal(),load:async()=>{},unload:async()=>{},exports:{identity:async()=>({})}};
 const session={detached:signal(),createScript:async()=>++scripts===1?probe:agent,detach:async()=>{calls.detach++;}};
 const adapters={initialize:async()=>{initialize++;assert(fs.existsSync(tempDir));assert(fs.existsSync(storage.reserveFile));},acquireLease:async()=>({release:async()=>{calls.release++;}}),preflight:async()=>({target:{pid:1},files:{}}),attach:async()=>{calls.attach++;return session;},verifyAttached:async()=>({}),deliver:async(v,b,context)=>{
  await deliverEvents(v,b,context);
  if(b.length&&settings.ackLost&&delivered++===0)throw Error('Lost ACK after durable delivery');
  if(b.length&&settings.delayAck&&delivered++===0)await new Promise(r=>setTimeout(r,40));
 },startViewer:opts=>startMeter(opts)};
 instance=new ResearchLifecycle({dataDir,sessionId,storage,agentFiles:[],hashes:{},agentSource:'FAKE NATIVE API ONLY',port:0,durationMs:settings.delayAck?80:25,pumpMs:2,cleanupMs:settings.delayAck?15:2000,drainMs:100,maxPending:1000},adapters);
 if(settings.lowBefore)spaceLow=true;
 return {instance,storage,calls,dataDir,sessionId,initialized:()=>initialize};
}

test('storage thresholds reject unsafe values and preserve inherited environment outside supplied object',()=>{
 assert.throws(()=>storagePolicy({minFreeMiB:0}));assert.throws(()=>storagePolicy({maxSessionMiB:64,maxTempMiB:64}));assert.throws(()=>storagePolicy({maxTempMiB:'NaN'}));
 const before=process.env.TEMP,env={TEMP:'C:/old',TMP:'C:/old',NODE_COMPILE_CACHE:'C:/cache',NODE_V8_COVERAGE:'C:/coverage'};
 configureProcessTemp('G:/isolated',env);assert.equal(env.TEMP,'G:/isolated');assert.equal(env.TMP,'G:/isolated');assert.equal(env.NODE_COMPILE_CACHE,undefined);assert.equal(process.env.TEMP,before);
});
test('low free space blocks binding initialization and attachment; no foreign reserve is removed',async t=>{
 const h=harness(t,{lowBefore:true});fs.writeFileSync(h.storage.reserveFile,'foreign');const result=await h.instance.run();assert.equal(result.complete,false);assert.equal(h.calls.attach,0);assert.equal(h.initialized(),0);assert.equal(fs.readFileSync(h.storage.reserveFile,'utf8'),'foreign');
});
test('successful bounded storage session preserves exact Int64, crit and native-wire replay',async t=>{
 const h=harness(t);const r=await h.instance.run();assert.equal(r.complete,true);assert.equal(h.initialized(),1);assert(!fs.existsSync(h.storage.reserveFile));
 const report=await analyze(h.dataDir,h.sessionId);assert.equal(report.complete,true);assert.equal(report.observed.goldAcceptedExact,'9007199254740993');assert.equal(report.observed.criticalHits,1);assert.equal(report.damage,7.5);assert.equal(report.wireReplayEquivalent,true);
});
for(const settings of [{fault:'journal-'},{fault:'capture-'},{fault:'research-wire-',failWrite:2},{budget:true},{lowAfterStart:true}])test('storage fault preserves evidence and detaches: '+JSON.stringify(settings),async t=>{
 const h=harness(t,settings);const result=await h.instance.run();assert.equal(result.complete,false);assert.equal(result.status,'fatal');assert.equal(result.cleanupConfirmed,true);assert.equal(h.calls.stop,1);assert.equal(h.calls.detach,1);assert.equal(h.calls.release,1);assert(!fs.existsSync(h.storage.reserveFile));
 assert.equal(JSON.parse(fs.readFileSync(result.rawFile+'.session.json')).complete,false);
 if(settings.fault==='journal-'){
  const raw=await replay(result.rawFile);assert.equal(raw.snapshot.telemetry.gold.observedExact,'9007199254740993');assert(result.undeliveredEvents>0);
  const original=fs.readFileSync(result.journalFile),recovered=path.join(h.dataDir,'recovered.ndjson');const recovery=recoverJournal(result.journalFile,recovered);assert(recovery.firstProblem);assert.equal(recovery.events,0);assert.deepEqual(fs.readFileSync(result.journalFile),original);
  assert.throws(()=>openJournal(result.journalFile,{mode:'resume',sessionId:h.sessionId}),/Unterminated/);
 }
 if(settings.fault==='research-wire-'){
  const bytes=fs.readFileSync(h.instance.wireFile);h.instance.message({type:'send',payload:{type:'events',events:events(h.sessionId)}});assert.deepEqual(fs.readFileSync(h.instance.wireFile),bytes);assert(h.instance.wirePoisoned);
 }
});
test('wire manifest ENOSPC prevents attachment and retains its partial original',async t=>{
 const h=harness(t,{fault:'research-wire-'}),r=await h.instance.run();assert.equal(r.complete,false);assert.equal(h.calls.attach,0);assert.equal(h.calls.detach,0);assert(fs.statSync(h.instance.wireFile).size>0);assert(!fs.existsSync(h.storage.reserveFile));
});
test('lost delivery acknowledgement retries identical frozen batch without changing journal bytes',async t=>{
 const h=harness(t,{ackLost:true,repeat:true}),result=await h.instance.run();assert.equal(result.complete,true);assert.deepEqual(fs.readFileSync(result.rawFile),fs.readFileSync(result.journalFile));
 const report=await analyze(h.dataDir,h.sessionId);assert.equal(report.complete,true);assert.equal(report.observed.goldAcceptedExact,'9007199254740993');assert.equal(report.damage,7.5);
});
test('restarted collector uses a fresh session and cannot alter settled accounting',async t=>{
 const a=harness(t),ar=await a.instance.run(),before=fs.readFileSync(ar.rawFile);const b=harness(t),br=await b.instance.run();assert.notEqual(a.sessionId,b.sessionId);assert.equal(br.complete,true);assert.deepEqual(fs.readFileSync(ar.rawFile),before);assert.equal((await replay(ar.rawFile)).snapshot.totalDamage,7.5);
 const duplicate=new ResearchLifecycle(a.instance.options,a.instance.adapters),rejected=await duplicate.run();assert.equal(rejected.complete,false);assert.deepEqual(fs.readFileSync(ar.rawFile),before);
});
test('temp growth and per-session growth fail closed without counting historical captures',t=>{
 const dir=folder(t),s=crypto.randomUUID(),temp=path.join(dir,'temp');const guard=new StorageGuard({dataDir:dir,tempDir:temp,sessionId:s,space:p=>({path:p,volume:1,availableBytes:9999999999}),tempBytes:()=>0});guard.start();
 fs.writeFileSync(path.join(dir,'historical.ndjson'),'old data');guard.monitor();guard.tempBytes=()=>guard.policy.maxTempBytes+1;assert.throws(()=>guard.monitor(),/temp budget/);guard.releaseReserve();guard.releaseReserve();assert.equal(fs.readFileSync(path.join(dir,'historical.ndjson'),'utf8'),'old data');
});
test('interrupted write recovers complete records only; original and other sessions stay untouched',t=>{
 const dir=folder(t),s=crypto.randomUUID(),file=path.join(dir,'broken.ndjson'),record={kind:'damage',id:s+':hit',sessionId:s,captureSequence:1,t:1,amount:5,actual:true};
 fs.writeFileSync(file,JSON.stringify(record)+'\n{"kind":"damage"');const before=fs.readFileSync(file),scan=scanJournal(file,{tolerateDamage:true});assert.equal(scan.events,1);const output=path.join(dir,'new-recovery.ndjson'),r=recoverJournal(file,output);assert.equal(r.events,1);assert(r.unrecoveredBytes>0);assert.deepEqual(fs.readFileSync(file),before);assert.throws(()=>recoverJournal(file,output),/exists/);
});
test('research temp paths must be fresh and outside the game',t=>{
 const dir=folder(t),game=path.join(dir,'game');fs.mkdirSync(game);const base=['--prepare','--game-root',game,'--output',path.join(dir,'capture'),'--session',crypto.randomUUID(),'--seconds','60','--max-events','150000'];assert.throws(()=>parseArguments([...base,'--temp-dir',path.join(game,'temp')]),/inside the game/);assert.throws(()=>parseArguments([...base,'--temp-dir',dir]),/fresh/);assert.equal(parseArguments(base).policy.minFreeBytes,2048*MiB);
});
test('delayed successful delivery beyond timeout can retry without duplicate journal bytes',async t=>{
 const h=harness(t,{delayAck:true}),r=await h.instance.run();assert.equal(r.complete,true);assert.deepEqual(fs.readFileSync(r.rawFile),fs.readFileSync(r.journalFile));assert.equal((await analyze(h.dataDir,h.sessionId)).wireReplayEquivalent,true);
});
test('delivery identities reject conflicts and cross-session replay before any append',async t=>{
 const d=folder(t),s=crypto.randomUUID(),v=startMeter({port:0,journal:path.join(d,'events.ndjson'),sessionId:s});await once(v.server,'listening');v.url='http://127.0.0.1:'+v.server.address().port;try{
 const e={id:s+':1',sessionId:s,captureSequence:1,kind:'damage',t:1,amount:5,actual:true},context={deliveryId:s+':delivery:1'};
 await deliverEvents(v,[e],context);const original=fs.readFileSync(v.journal);await deliverEvents(v,[e],context);assert.deepEqual(fs.readFileSync(v.journal),original);
 await assert.rejects(()=>deliverEvents(v,[{...e,amount:6}],context),/Conflicting delivery/);await assert.rejects(()=>deliverEvents(v,[e],{deliveryId:crypto.randomUUID()+':delivery:1'}),/session mismatch/);assert.deepEqual(fs.readFileSync(v.journal),original);
 }finally{await v.close();}
});
test('replay adapter supports the reviewed 25000 evidence ceiling and rejects the next occurrence',()=>{
 const s=crypto.randomUUID(),a=new ResearchAdapter(s);let index=0;
 const batch=n=>Array.from({length:n},()=>({id:'cow-'+(++index),t:index,kind:'capability',metric:'phase51_research_evidence',available:false,nativeEvidence:{kind:'cow',occurrenceId:s+':'+index,returnedNormally:true,handled:false,requested:'1'}}));
 for(let n=0;n<25;n++)a.transform(batch(1000));assert.equal(a.seen.size,25000);assert.throws(()=>a.transform(batch(1)),/evidence limit/);
});
