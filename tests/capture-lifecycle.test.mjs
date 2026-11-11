import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {CaptureLifecycle} from '../capture-lifecycle.mjs';
import {openJournal} from '../journal.mjs';
import {replay} from '../session.mjs';

function signal(){const handlers=new Set();return {connect:fn=>handlers.add(fn),disconnect:fn=>handlers.delete(fn),emit:(...args)=>{for(const fn of handlers)fn(...args);}};}
const hit={kind:'damage',id:'hit',t:0,amount:100,actual:true};
function setup(t,settings={}){
 const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-lifecycle-'));t.after(()=>fs.rmSync(dataDir,{recursive:true,force:true}));
 const calls={attach:0,start:0,stop:0,unload:0,detach:0,close:0,release:0,deliver:0};let instance,viewer;const deliveries=new Set();
 const agent={message:signal(),load:async()=>{},unload:async()=>{calls.unload++;if(settings.unloadFailure)throw Error('unload failure');},exports:{
  start:async()=>{calls.start++;if(settings.startFailure)throw Error('startup failure');if(settings.startTimeout)return new Promise(()=>{});if(settings.onStart)return settings.onStart({instance,agent,session});agent.message.emit({type:'send',payload:{type:'events',events:[hit]}});return {attached:35};},
  stop:async()=>{calls.stop++;if(settings.stopFailure)throw Error('stop failure');agent.message.emit({type:'send',payload:{type:'events',events:[{kind:'capability',id:'end',t:10,metric:'capture',available:false}]}});return true;}
 }};
 const probe={message:signal(),load:async()=>{},unload:async()=>{},exports:{identity:async()=>({pid:123})}};
 let scripts=0;
 const session={detached:signal(),createScript:async()=>++scripts===1?probe:agent,detach:async()=>{calls.detach++;if(settings.detachFailure)throw Error('detach failure');session.detached.emit('application-requested');}};
 const adapters={
  timeoutMillis:(label,ms)=>settings.startTimeout&&label==='Agent startup'?10:settings.attachDelay&&label==='Frida attachment'?5:ms,
  acquireLease:async()=>({release:async()=>{calls.release++;}}),
  preflight:async()=>{if(settings.preflightFailure)throw Error('build mismatch');return {target:{pid:123},files:{}};},
  verifyAttached:async()=>{if(settings.attachedMismatch)throw Error('attached module mismatch');return {};},
  attach:async()=>{calls.attach++;if(settings.attachFailure)throw Error('attachment failure');if(settings.attachDelay)await new Promise(r=>setTimeout(r,settings.attachDelay));return session;},
  startViewer:options=>{const writer=openJournal(options.journal,{sessionId:options.sessionId});viewer={writer,ready:Promise.resolve(),url:'fake',close:async()=>{calls.close++;writer.close();}};return viewer;},
  deliver:async(_,batch,{deliveryId}={})=>{calls.deliver++;if(settings.authFailure&&!batch.length)throw Error('authentication failure');if(settings.deliveryFailure&&batch.length)throw Error('receiver unavailable');if(deliveryId&&deliveries.has(deliveryId))return;viewer.writer.append(settings.mutateTransport?batch.map(e=>({...e,ownerBasis:'corrupted description'})):batch);if(deliveryId)deliveries.add(deliveryId);if(settings.ackLoss&&!settings.ackLost&&batch.length){settings.ackLost=true;throw Error('ack lost after durable commit');}},
  ...(settings.monitorFailure?{monitor:async()=>{throw Error('game restarted');}}:{}),
  ...(settings.restoration?{verifyRestored:async()=>{assert.equal(calls.unload,1);assert.equal(calls.detach,0);return settings.restoration;}}:{}),
  ...(settings.rawFailure?{openRaw:(file,opts)=>{const writer=openJournal(file,opts);return {...writer,append:()=>{throw Error('raw disk failure');}};}}:{})
 };
 instance=new CaptureLifecycle({dataDir,sessionId:crypto.randomUUID(),port:0,hashes:{},agentFiles:[],agentSource:'TEST ONLY; never evaluated',startupMs:5000,cleanupMs:100,drainMs:30,durationMs:10,pumpMs:2,monitorMs:2,maxPending:3,...settings.options},adapters);
 return {instance,calls,agent,session,dataDir};
}

test('bounded completion drains and closes once; run and repeated stop are idempotent',async t=>{
 const {instance,calls}=setup(t);const work=instance.run();assert.equal(instance.run(),work);const result=await work;
 assert.equal(result.status,'completed');assert.equal(result.complete,true);assert.equal(calls.stop,1);assert.equal(calls.unload,1);assert.equal(calls.detach,1);assert.equal(calls.close,1);assert.equal(calls.release,1);
 const raw=await replay(result.rawFile),journal=await replay(result.journalFile);assert.deepEqual(raw.snapshot,journal.snapshot);assert.equal(raw.snapshot.totalDamage,100);assert.equal(raw.snapshot.capture.complete,true);
 instance.requestStop();instance.requestStop();assert.equal(await instance.run(),result);assert.equal(calls.stop,1);
});

test('native restoration is checked after unload, including partial startup failure',async t=>{
 const {instance,calls}=setup(t,{startFailure:true,restoration:{ok:true,rangesChecked:1507}}),r=await instance.run();assert.equal(r.complete,false);assert.equal(r.cleanupConfirmed,true);assert.equal(calls.detach,1);assert.equal(r.restoration.ok,true);assert(r.cleanupStages.some(s=>s.stage==='Native restoration'&&s.ok));
});
test('persistent native mismatch remains incomplete with evidence and held lease',async t=>{
 const proof={ok:false,mismatches:[{rva:'0xcd60c0',expected:[72],observed:[233]}]},h=setup(t,{restoration:proof}),r=await h.instance.run();assert.equal(r.cleanupConfirmed,false);assert.equal(r.complete,false);assert.equal(h.calls.detach,1);assert.equal(h.calls.release,0);assert.deepEqual(r.restoration,proof);assert(r.cleanupStages.some(s=>s.stage==='Native restoration'&&!s.ok));
});
test('failed unload cannot be mistaken for verified native restoration',async t=>{
 const h=setup(t,{unloadFailure:true,restoration:{ok:true}}),r=await h.instance.run();assert.equal(r.cleanupConfirmed,false);assert.equal(r.restoration,undefined);assert.match(r.error,/Cannot verify after failed unload/);assert.equal(h.calls.detach,1);assert.equal(h.calls.release,0);
});

test('user stop has its own terminal status and no synthetic completion',async t=>{
 const {instance}=setup(t,{options:{durationMs:null},onStart:({instance,agent})=>{agent.message.emit({type:'send',payload:{type:'events',events:[hit]}});setTimeout(()=>{instance.requestStop();instance.requestStop();},2);return {attached:35};}});
 const result=await instance.run();assert.equal(result.status,'stopped_by_user');assert.equal(result.complete,true);
});

for(const [name,setting] of [['preflight hash failure','preflightFailure'],['attachment failure','attachFailure'],['startup failure','startFailure'],['startup timeout','startTimeout'],['agent error','agentError'],['attached module mismatch','attachedMismatch'],['viewer authentication failure','authFailure'],['raw write failure','rawFailure']])test(name+' is never successful',async t=>{
 const settings={[setting]:true};if(setting==='agentError')settings.onStart=({agent})=>{agent.message.emit({type:'error',description:'injected agent crash'});return {attached:35};};
 const {instance,calls}=setup(t,settings),result=await instance.run();assert.equal(result.complete,false);assert.equal(result.status,'fatal');assert(result.error);
 if(['preflightFailure','authFailure'].includes(setting))assert.equal(calls.attach,0);
 if(setting==='attachedMismatch')assert.equal(calls.start,0);
 if(setting!=='preflightFailure')assert.equal(calls.close,1);
 const manifest=JSON.parse(fs.readFileSync(result.rawFile+'.session.json'));assert.equal(manifest.complete,false);assert.equal(manifest.status,'fatal');
});

test('late attachment after timeout is detached before releasing the observer lease',async t=>{
 const {instance,calls}=setup(t,{attachDelay:25,options:{cleanupMs:200}});const result=await instance.run();assert.equal(result.complete,false);assert.equal(calls.start,0);assert.equal(calls.detach,1);assert.equal(calls.release,1);
});

test('backlog overflow autonomously stops and preserves replayable raw events',async t=>{
 const {instance,calls}=setup(t,{deliveryFailure:true,onStart:({agent})=>{agent.message.emit({type:'send',payload:{type:'events',events:Array.from({length:4},(_,i)=>({...hit,id:'hit'+i,t:i}))}});return {attached:35};}});
 const result=await instance.run();assert.equal(result.status,'incomplete');assert.equal(result.complete,false);assert.equal(calls.stop,1);assert.equal(calls.detach,1);assert(result.undeliveredEvents>=4);assert.equal((await replay(result.rawFile)).snapshot.totalDamage,400);assert.equal((await replay(result.rawFile)).snapshot.quality.complete,false);
});

test('lost HTTP acknowledgement retries without adding damage or changing replay',async t=>{
 const {instance}=setup(t,{ackLoss:true});const result=await instance.run();assert.equal(result.complete,true);
 const raw=await replay(result.rawFile),journal=await replay(result.journalFile);assert.equal(journal.snapshot.totalDamage,100);assert.deepEqual(raw.snapshot,journal.snapshot);
});

test('descriptive-field corruption cannot be declared complete even when numeric accounting matches',async t=>{
 const {instance}=setup(t,{mutateTransport:true}),r=await instance.run();assert.equal(r.complete,false);assert.equal(r.status,'incomplete');assert.equal(r.cleanupConfirmed,true);assert.equal(r.journalConsistency.byteIdentical,false);assert.match(r.error,/byte mismatch/);
 assert.equal((await replay(r.rawFile)).snapshot.totalDamage,(await replay(r.journalFile)).snapshot.totalDamage);
});

test('repeated agent delivery retains the original capture sequence',async t=>{
 const {instance}=setup(t,{onStart:({agent})=>{for(let i=0;i<2;i++)agent.message.emit({type:'send',payload:{type:'events',events:[hit]}});return {attached:35};}});
 const result=await instance.run();assert.equal(result.complete,true);const r=await replay(result.rawFile);assert.equal(r.snapshot.totalDamage,100);assert.equal(result.capturedEvents,2);assert.equal(r.events,3);
});

for(const setting of ['stopFailure','unloadFailure','detachFailure'])test(setting+' is incomplete and never releases an uncertain observer lease',async t=>{
 const {instance,calls}=setup(t,{[setting]:true});const result=await instance.run();assert.equal(result.complete,false);assert.equal(result.status,'incomplete');assert.equal(result.cleanupConfirmed,false);assert.equal(calls.release,0);assert.equal(calls.close,1);
});

test('unexpected detach marks capture incomplete and does not reattach',async t=>{
 const {instance,calls}=setup(t,{onStart:({session,agent})=>{agent.message.emit({type:'send',payload:{type:'events',events:[hit]}});setTimeout(()=>session.detached.emit('process-terminated'),2);return {attached:35};}});
 const result=await instance.run();assert.equal(result.status,'incomplete');assert.equal(calls.attach,1);assert.equal(calls.stop,0);assert.equal(calls.detach,0);
});

test('monitor rejects restart and converges on the same shutdown path',async t=>{
 const {instance,calls}=setup(t,{monitorFailure:true});const result=await instance.run();assert.equal(result.status,'incomplete');assert.match(result.error,/restarted/);assert.equal(calls.stop,1);assert.equal(calls.detach,1);
});

test('existing recording is never overwritten, even on startup failure',async t=>{
 const {instance}=setup(t);const file=path.join(instance.options.dataDir,'capture-'+instance.options.sessionId+'.ndjson');fs.writeFileSync(file,'preserve these bytes');const result=await instance.run();assert.equal(result.status,'fatal');assert.equal(fs.readFileSync(file,'utf8'),'preserve these bytes');assert.equal(fs.existsSync(file+'.session.json'),false);
});

test('a stop requested during startup prevents a later attachment',async t=>{
 const {instance,calls}=setup(t);fs.writeFileSync(path.join(instance.options.dataDir,'capture-stop-'+instance.options.sessionId+'.request'),'stop');const result=await instance.run();assert.equal(calls.attach,0);assert.equal(calls.start,0);assert.equal(result.complete,false);assert.equal(result.firstStopRequest.status,'stopped_by_user');
});
