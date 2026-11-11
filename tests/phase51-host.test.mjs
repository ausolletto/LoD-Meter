import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import crypto from 'node:crypto';
import {parseArguments,main,ResearchLifecycle} from '../research/phase51/observe.mjs';import {ResearchAdapter} from '../research/phase51/adapter.mjs';import {openJournal} from '../journal.mjs';import {replay} from '../session.mjs';import {analyze} from '../research/phase51/analyze.mjs';
const S='00000000-0000-0000-0000-000000000051';
const evidence=(nativeEvidence,over={})=>({id:'e',t:5,kind:'capability',metric:'phase51_research_evidence',available:false,nativeEvidence:{occurrenceId:S+':native:1',returnedNormally:true,...nativeEvidence},...over});
const stackable=(over={})=>({kind:'stackable',item:'1',requested:'100',accepted:'80',clamps:[{caller:'0x729792',current:'10',requested:'100',accepted:'80'}],chain:{caller:'0x542536',occurrenceId:S+':wrapper:1'},...over});
const deferred=(over={})=>({kind:'deferred',clamps:[{caller:'0x7ca004',current:'9007199254740993',requested:'100',accepted:'80'}],markers:[{caller:'0x7ca055',postCommitTotal:'9007199254741073',t:4}],transforms:[{source:'CoinGrantUtil.FlushPending',input:'20',output:'100'}],...over});
function signal(){const handlers=new Set();return {connect:fn=>handlers.add(fn),disconnect:fn=>handlers.delete(fn),emit:(...args)=>{for(const fn of handlers)fn(...args);}};}
function setup(t,{batch=[evidence(stackable())],error=null,restorationError=false,rawFailure=false,backlog=false,preflightFailure=null}={}){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-phase51-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));let instance,scripts=0;const calls={attach:0,stop:0,detach:0,release:0};
 const agent={message:signal(),load:async()=>{},unload:async()=>{},exports:{start:async()=>{agent.message.emit({type:'send',payload:{type:'events',events:batch}});if(error)agent.message.emit({type:'send',payload:{type:'phase51-fatal',error}});return {research:true};},stop:async()=>{calls.stop++;if(restorationError)throw Error('Native restoration mismatch');return true;}}};
 const probe={message:signal(),load:async()=>{},unload:async()=>{},exports:{identity:async()=>({})}},session={detached:signal(),createScript:async()=>++scripts===1?probe:agent,detach:async()=>{calls.detach++;}};
 const adapters={acquireLease:async()=>({release:async()=>{calls.release++;}}),preflight:async()=>{if(preflightFailure)throw Error(preflightFailure);return {target:{pid:1},files:{}};},attach:async()=>{calls.attach++;return session;},verifyAttached:async()=>({}),startViewer:opts=>{const writer=openJournal(opts.journal,{sessionId:opts.sessionId});return {writer,ready:Promise.resolve(),url:'fake',close:async()=>writer.close()};},deliver:async(v,events)=>{if(backlog&&events.length)throw Error('fake receiver down');v.writer.append(events);},...(rawFailure?{openRaw:()=>{throw Error('Injected disk failure');}}:{})};
 instance=new ResearchLifecycle({dataDir:dir,sessionId:S,agentFiles:[],hashes:{},agentSource:'FAKE, NEVER EVALUATED',durationMs:10,pumpMs:2,cleanupMs:100,drainMs:10,maxPending:backlog?1:100},adapters);
 return {instance,calls,dir};
}
test('preparation defaults cannot import Frida or attach; explicit enable and bounded parameters required',async()=>{
 assert.equal(parseArguments([]).mode,'help');const base=['--game-root','fake-game','--output','new-test-output','--session',S,'--seconds','60','--max-events','150000'];assert.throws(()=>parseArguments(['--attach',...base]),/acknowledge/);assert.throws(()=>parseArguments(['--attach','--prepare',...base]),/exactly one/);assert.throws(()=>parseArguments(['--prepare',...base,'--seconds','100']),/Duplicate/);assert.throws(()=>parseArguments(['--prepare','--unknown']),/Unknown/);assert.equal((await main(['--self-test'])).gameAttached,false);
});
test('output cannot overlap game files or overwrite an existing folder',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-plan-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));const args=['--prepare','--game-root',dir,'--output',path.join(dir,'new'),'--session',S,'--seconds','60','--max-events','150000'];assert.throws(()=>parseArguments(args),/inside the game/);args[4]=dir;assert.throws(()=>parseArguments(args));
});
test('terminal acceptance differs from request; duplicate callbacks never create currency twice',()=>{
 const a=new ResearchAdapter(S),rows=a.transform([evidence(stackable()),evidence(stackable(),{id:'repeat'})]);assert.equal(rows.filter(e=>e.kind==='reward').length,1);assert.equal(rows.find(e=>e.kind==='reward').amount,'80');assert.equal(rows.find(e=>e.kind==='gold_attribution').parts[0].ownerId,null);assert.throws(()=>a.transform([evidence(stackable({accepted:'81'}),{id:'conflict'})]),/Conflicting/);
});
test('rejected Gold awards and Cow handling never become income',()=>{
 const a=new ResearchAdapter(S);assert.equal(a.transform([evidence(stackable({accepted:'0',clamps:[]}))]).filter(e=>e.kind==='reward').length,0);assert.equal(a.transform([evidence({kind:'cow',requested:'100',handled:true,occurrenceId:S+':cow'})]).filter(e=>e.kind==='reward').length,0);
});
test('deferred terminal accepts exact Int64 markers and rejects missing or conflicting proof',()=>{
 const a=new ResearchAdapter(S);assert.equal(a.transform([evidence(deferred())]).find(e=>e.kind==='reward').amount,'80');for(const change of [{markers:[]},{transforms:[]},{markers:[{caller:'0x7ca055',postCommitTotal:'9007199254741072'}]},{clamps:[{caller:'wrong',accepted:'80',current:'0',requested:'100'}]}])assert.throws(()=>new ResearchAdapter(S).transform([evidence(deferred(change))]),/Expected|mismatch/);
});
test('no wrapper correlation keeps accepted currency source unknown',()=>{
 const rows=new ResearchAdapter(S).transform([evidence(stackable({chain:null}))]);assert.equal(rows.filter(e=>e.kind==='reward').length,1);assert.equal(rows.filter(e=>e.kind==='gold_attribution').length,0);
});
test('foreign sessions, unknown evidence, batch and total limits fail closed',()=>{
 assert.throws(()=>new ResearchAdapter(S).transform([evidence(stackable(),{sessionId:'foreign'})]),/session/);assert.throws(()=>new ResearchAdapter(S).transform([evidence({kind:'mystery'})]),/Unknown/);assert.throws(()=>new ResearchAdapter(S).transform(new Array(2001)),/batch limit/);assert.throws(()=>new ResearchAdapter(S,{maxEvents:1}).transform([evidence(stackable())]),/event limit/);
});
test('research lifecycle keeps native wire and identical raw/delivery journals with deterministic replay',async t=>{
 const h=setup(t),result=await h.instance.run();assert.equal(result.complete,true);assert.deepEqual(fs.readFileSync(result.rawFile),fs.readFileSync(result.journalFile));const r=await replay(result.rawFile),j=await replay(result.journalFile);assert.deepEqual(r.snapshot,j.snapshot);assert.equal(r.snapshot.telemetry.gold.observedExact,'80');assert.equal(r.snapshot.telemetry.gold.complete,false);assert.equal(r.snapshot.farming.rows.find(r=>r.resource==='gold').available,false);assert(fs.readFileSync(h.instance.wireFile,'utf8').includes('stackable'));assert.equal(h.calls.stop,1);assert.equal(h.calls.detach,1);assert.equal(h.calls.release,1);const report=await analyze(h.dir,S);assert.equal(report.complete,true);assert.equal(report.observed.goldAcceptedExact,'80');
});
test('conflicting native evidence is retained in wire and cannot produce a successful capture',async t=>{
 const h=setup(t,{batch:[evidence(deferred({markers:[]}))]}),r=await h.instance.run();assert.equal(r.complete,false);assert.equal(r.status,'fatal');assert.match(fs.readFileSync(h.instance.wireFile,'utf8'),/deferred/);assert.equal(h.calls.detach,1);
});
for(const fault of [{error:'native callback failed'},{restorationError:true},{rawFailure:true},{backlog:true}])test('research failure cleanup: '+Object.keys(fault)[0],async t=>{
 const h=setup(t,fault),r=await h.instance.run();assert.equal(r.complete,false);assert.notEqual(r.status,'completed');if(!fault.rawFailure)assert.equal(h.calls.detach,1);
});
test('repeated start/stop cannot attach or detach twice',async t=>{
 const h=setup(t),work=h.instance.run();assert.equal(h.instance.run(),work);await work;h.instance.requestStop();await h.instance.run();assert.equal(h.calls.attach,1);assert.equal(h.calls.detach,1);
});
test('wire truncation cannot pass independent replay validation',async t=>{
 const h=setup(t);await h.instance.run();fs.appendFileSync(h.instance.wireFile,'{"truncated":');const r=await analyze(h.dir,S);assert.equal(r.complete,false);assert.equal(r.wireReplayEquivalent,false);assert.match(r.wireError,/Unterminated/);
});
test('kill-percent and enemy kill paths remain distinct evidence with the same broad kill category',()=>{
 for(const caller of ['0x541dbd','0x57cb13']){const events=new ResearchAdapter(S).transform([evidence(stackable({chain:{caller,occurrenceId:S+':wrapper'}}))]);const a=events.find(e=>e.kind==='gold_attribution');assert.equal(a.parts[0].source,'kill');assert.match(a.parts[0].basis,new RegExp(caller));assert.equal(a.parts[0].ownerId,null);}
});
test('missing commit timestamp or exhausted native evidence budget fails closed',()=>{
 assert.throws(()=>new ResearchAdapter(S).transform([evidence(deferred({markers:[{caller:'0x7ca055',postCommitTotal:'9007199254741073'}]}))]),/timestamp/);const a=new ResearchAdapter(S,{maxEvidence:1});a.transform([evidence(stackable())]);assert.throws(()=>a.transform([evidence(stackable({occurrenceId:S+':native:2'}),{id:'e2'})]),/evidence limit/);
});
for(const reason of ['build hash mismatch','existing capture is active'])test('research preflight prevents attachment: '+reason,async t=>{const h=setup(t,{preflightFailure:reason});const r=await h.instance.run();assert.equal(r.complete,false);assert.equal(h.calls.attach,0);assert.match(r.error,new RegExp(reason));});
