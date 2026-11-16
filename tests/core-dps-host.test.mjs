import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {CoreDpsLifecycle,LIMITS,validateContract,compareNativeBytes,parseArguments,main} from '../research/core-dps/observe.mjs';
import {openJournal} from '../journal.mjs';
import {replay} from '../session.mjs';
import {assertPriorCleanup} from '../target-guard.mjs';

const contract={schemaVersion:1,productionEnabled:false,buildId:'synthetic-test-only',hashes:{'GameAssembly.dll':'a'.repeat(64),'Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat':'b'.repeat(64)},methods:[{key:'hpLoss',className:'SimpleEnemy',name:'ProcessIncomingDamageHit',parameters:['System.Double'],returns:'System.Void',static:false,rva:'0x100',bytes:[72,137,92,36,8,87,72,131]}],fields:[{className:'SimpleEnemy',name:'hp',type:'System.Double',offset:64}]};
const fresh=()=>structuredClone(contract);
const parsedPathAdapters={paths:path.win32,resolve:f=>f,exists:()=>false};
const sessionId='2e8723db-50e3-4582-bdda-7966c5f6fab7';
const args=mode=>[mode,'--game-root','E:\\Game','--output','G:\\LoD-Meter\\Recordings\\Current\\core-'+sessionId,'--temp-dir','G:\\LoD-Meter\\Temp\\core-'+sessionId,'--session',sessionId,'--seconds','60','--max-events','150000'];
const nativeRows=()=>contract.methods.map(m=>({rva:m.rva,observed:[...m.bytes]}));

test('core host requires explicit approval and fixed bounded G: paths',()=>{
 const prepared=parseArguments(args('--prepare'),parsedPathAdapters);assert.equal(prepared.mode,'prepare');assert.equal(prepared.durationMs,60000);assert.equal(prepared.maxPending,10000);assert.equal(prepared.maxNativeBatch,2000);assert.equal(prepared.batchSize,500);
 assert.throws(()=>parseArguments(args('--attach'),parsedPathAdapters),/approval/);
 assert.equal(parseArguments([...args('--attach'),'--approved'],parsedPathAdapters).mode,'attach');
 assert.throws(()=>parseArguments(['--self-test','--attach'],parsedPathAdapters),/cannot attach/);
 assert.throws(()=>parseArguments([...args('--prepare'),'--approved'],parsedPathAdapters),/only valid/);
 assert.throws(()=>parseArguments(args('--prepare').map(v=>v.startsWith('G:')?v.replace('G:','C:'):v),parsedPathAdapters),/G:/);
 assert.throws(()=>parseArguments(args('--prepare'),{...parsedPathAdapters,resolve:f=>f.startsWith('G:')?f.replace('G:','C:'):f}),/G:/);
 assert.throws(()=>parseArguments(args('--prepare'),{...parsedPathAdapters,exists:()=>true}),/exists/);
 assert.throws(()=>parseArguments(args('--prepare').map(v=>v==='60'?'120':v),parsedPathAdapters),/exactly 60/);
});

test('missing hashes, malformed bytes and overlapping guards fail closed',()=>{
 assert.throws(()=>validateContract(null),/contract/);const hash=fresh();delete hash.hashes['GameAssembly.dll'];assert.throws(()=>validateContract(hash),/SHA-256/);
 const byte=fresh();byte.methods[0].bytes[2]=256;assert.throws(()=>validateContract(byte),/Malformed/);
 const overlap=fresh();overlap.methods.push({...overlap.methods[0],key:'overlap',rva:'0x104'});assert.throws(()=>validateContract(overlap),/Overlapping/);
 const field=fresh();field.fields.push({...field.fields[0]});assert.throws(()=>validateContract(field),/duplicate native field/);
});

test('independent byte comparison preserves exact expected and observed evidence',()=>{
 assert.equal(compareNativeBytes(nativeRows(),contract,'before').ok,true);const rows=nativeRows();rows[0].observed[0]=233;
 const report=compareNativeBytes(rows,contract,'before');assert.equal(report.ok,false);assert.deepEqual(report.mismatches[0],{method:'hpLoss',rva:'0x100',expected:contract.methods[0].bytes,observed:rows[0].observed});
 assert.throws(()=>compareNativeBytes([],contract,'after'),/Incomplete/);assert.throws(()=>compareNativeBytes([{rva:'0x101',observed:contract.methods[0].bytes}],contract,'after'),/Invalid/);
});

test('self-test is syntax-only and prepare creates no output or native binding',async()=>{
 let bundles=0,preflights=0;const buildBundle=()=>{bundles++;return {source:'/* native code is never evaluated in preparation */ throw Error("must not run");',agentFiles:[]};};
 const report=await main(['--self-test'],{contract,buildBundle});assert.equal(report.gameAttached,false);assert.equal(report.passed,true);assert.equal(bundles,1);
 const prepared=await main(args('--prepare'),{contract,buildBundle,pathAdapters:parsedPathAdapters,verifyBuild:()=>({synthetic:true}),Storage:class {preflight(){preflights++;return [{path:'G:',availableBytes:10000000000}];}}});
 assert.equal(prepared.gameAttached,false);assert.equal(prepared.productionEnabled,false);assert.equal(preflights,1);assert.equal(prepared.limits.maxEvents,150000);
});

function signal(){const handlers=new Set();return {connect:fn=>handlers.add(fn),emit:(...args)=>{for(const fn of handlers)fn(...args);}};}
function setup(t,settings={}){
 const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-core-host-'));t.after(()=>{assert(path.resolve(dataDir).startsWith(path.resolve(os.tmpdir())+path.sep));fs.rmSync(dataDir,{recursive:true,force:true});});
 const calls={attach:0,createAgent:0,start:0,stop:0,unload:0,detach:0,release:0,readCode:0};let instance,viewer,scripts=0;
 const target={pid:123,startedAt:'synthetic-process-start',path:path.join(dataDir,'Legend of Defenders.exe')};
 const hit={kind:'damage',id:'hit',t:1,amount:100.75,actual:true,ownerId:1014,enemyLifeId:'enemy:1'};
 const probe={message:signal(),load:async()=>{},unload:async()=>{},exports:{identity:async()=>({pid:123}),readCode:async()=>{calls.readCode++;const rows=nativeRows();if(settings.beforeMismatch&&calls.readCode===1||settings.restorationMismatch&&calls.readCode===2)rows[0].observed[0]=233;return rows;}}};
 const agent={message:signal(),load:async()=>{},unload:async()=>{calls.unload++;if(settings.unloadFailure)throw Error('injected partial unload failure');},exports:{start:async()=>{calls.start++;assert.equal(calls.readCode,1);if(settings.startFailure)throw Error('injected partial startup');if(settings.onStart)return settings.onStart({instance,agent,hit});agent.message.emit({type:'send',payload:{type:'events',events:[hit]}});return {attached:1};},stop:async()=>{calls.stop++;if(settings.stopFailure)throw Error('injected stop failure');return true;}}};
 const session={detached:signal(),createScript:async()=>{if(++scripts===1)return probe;calls.createAgent++;return agent;},detach:async()=>{calls.detach++;session.detached.emit('application-requested');}};
 const deliveries=new Set();const adapters={acquireLease:async()=>({release:async()=>{calls.release++;}}),preflight:async()=>({target,files:{}}),verifyAttached:async()=>({pid:123}),attach:async()=>{calls.attach++;return session;},verifyAfterUnload:async()=>{assert.equal(calls.unload,1);assert.equal(calls.detach,0);},
  startViewer:opts=>{const writer=openJournal(opts.journal,{sessionId:opts.sessionId});viewer={ready:Promise.resolve(),url:'synthetic',writer,close:async()=>writer.close()};return viewer;},
  deliver:async(_,batch,{deliveryId}={})=>{if(settings.deliveryFailure&&batch.length)throw Error('synthetic viewer offline');if(deliveries.has(deliveryId))return;viewer.writer.append(batch);if(deliveryId)deliveries.add(deliveryId);}
 };
 instance=new CoreDpsLifecycle({dataDir,sessionId:crypto.randomUUID(),contract,hashes:contract.hashes,agentFiles:[],agentSource:'synthetic: never evaluated',durationMs:5,startupMs:2000,cleanupMs:100,drainMs:15,pumpMs:1,maxPending:10000,batchSize:500,...settings.options},adapters);
 return {instance,calls,target,dataDir};
}

test('core host verifies bytes before agent creation, restores after unload and replays exactly',async t=>{
 const h=setup(t),result=await h.instance.run();assert.equal(result.complete,true);assert.equal(result.cleanupConfirmed,true);assert.equal(h.calls.readCode,2);assert.equal(h.calls.detach,1);assert.equal(h.calls.release,1);assert.equal(result.journalConsistency.byteIdentical,true);
 const a=await replay(result.rawFile),b=await replay(result.journalFile);assert.deepEqual(a.snapshot,b.snapshot);assert.equal(a.snapshot.totalDamage,100.75);
 const wire=fs.readFileSync(h.instance.wireFile,'utf8').trim().split('\n').map(JSON.parse);assert.equal(wire[0].productionEnabled,false);assert.equal(wire.filter(r=>r.type==='native-byte-verification').length,2);
});

test('preexisting native mismatch prevents observation script creation and preserves bytes',async t=>{
 const h=setup(t,{beforeMismatch:true}),result=await h.instance.run();assert.equal(result.complete,false);assert.equal(h.calls.createAgent,0);assert.equal(h.calls.start,0);assert.equal(h.calls.detach,1);assert.equal(result.cleanupConfirmed,true);
 const manifest=JSON.parse(fs.readFileSync(result.rawFile+'.session.json'));assert.equal(manifest.nativeBefore.ok,false);assert.equal(manifest.nativeBefore.mismatches[0].observed[0],233);
});

test('partial hook startup still requires stop, unload and independent restoration',async t=>{
 const h=setup(t,{startFailure:true}),result=await h.instance.run();assert.equal(result.complete,false);assert.equal(result.status,'fatal');assert.equal(h.calls.stop,1);assert.equal(h.calls.unload,1);assert.equal(h.calls.readCode,2);assert.equal(result.cleanupConfirmed,true);
});

test('failed restoration retains its lease and blocks reattachment to the same process',async t=>{
 const h=setup(t,{restorationMismatch:true}),result=await h.instance.run();assert.equal(result.complete,false);assert.equal(result.cleanupConfirmed,false);assert.equal(h.calls.release,0);assert.equal(result.restoration.mismatches[0].observed[0],233);assert.throws(()=>assertPriorCleanup(h.target,h.dataDir),/cleanup unconfirmed/);
});

test('failed unload cannot claim restoration or successful cleanup',async t=>{
 const h=setup(t,{unloadFailure:true}),result=await h.instance.run();assert.equal(result.cleanupConfirmed,false);assert.equal(h.calls.readCode,1);assert.equal(h.calls.release,0);assert.equal(result.complete,false);
});

for(const [name,onStart] of [
 ['agent fatal',({agent})=>agent.message.emit({type:'send',payload:{type:'core-dps-fatal',error:'synthetic callback failure'}})],
 ['batch overflow',({agent,hit})=>agent.message.emit({type:'send',payload:{type:'events',events:Array.from({length:2001},(_,i)=>({...hit,id:'hit'+i}))}})],
 ['event overflow',({instance,agent,hit})=>{instance.receivedEvents=LIMITS.maxEvents;agent.message.emit({type:'send',payload:{type:'events',events:[hit]}});} ],
 ['out of scope reward',({agent})=>agent.message.emit({type:'send',payload:{type:'events',events:[{id:'reward',t:1,kind:'reward',amount:'1',resource:'Gold'}]}})],
 ['unverified critical coverage',({agent})=>agent.message.emit({type:'send',payload:{type:'events',events:[{id:'crit',t:1,kind:'capability',metric:'critical_hits',available:true}]}})],
 ['unverified critical flag',({agent,hit})=>agent.message.emit({type:'send',payload:{type:'events',events:[{...hit,crit:false}]}})]
])test(name+' is incomplete with original wire evidence retained',async t=>{const h=setup(t,{onStart}),result=await h.instance.run();assert.equal(result.status,'fatal');assert.equal(result.complete,false);assert.equal(result.capturedEvents,0);assert(fs.statSync(h.instance.wireFile).size>0);assert.equal(h.calls.detach,1);});

test('duplicate delivery is replay equivalent and backlog overflow remains incomplete',async t=>{
 const repeated=setup(t,{onStart:({agent,hit})=>{for(let i=0;i<2;i++)agent.message.emit({type:'send',payload:{type:'events',events:[hit]}});}}),r=await repeated.instance.run();assert.equal(r.complete,true);assert.equal((await replay(r.rawFile)).snapshot.totalDamage,100.75);assert.equal(r.journalConsistency.byteIdentical,true);
 const blocked=setup(t,{deliveryFailure:true,options:{maxPending:1},onStart:({agent,hit})=>agent.message.emit({type:'send',payload:{type:'events',events:[hit,{...hit,id:'second'}]}})}),b=await blocked.instance.run();assert.equal(b.complete,false);assert.equal(b.undeliveredEvents,2);assert.equal((await replay(b.rawFile)).snapshot.totalDamage,201.5);
});

test('cumulative finite-damage admission deduplicates repeated batches and rejects overflow before journal',async t=>{
 const amount=Number.MAX_VALUE*0.75;
 const h=setup(t,{onStart:({agent,hit})=>{const event={...hit,amount};for(let i=0;i<2;i++)agent.message.emit({type:'send',payload:{type:'events',events:[event]}});agent.message.emit({type:'send',payload:{type:'events',events:[{...event,id:'overflow'}]}});}});
 const result=await h.instance.run();assert.equal(result.complete,false);assert.match(result.error,/Cumulative core damage/);
 const recorded=await replay(result.rawFile);assert.equal(recorded.snapshot.totalDamage,amount);assert.equal(recorded.accepted,1);assert.equal(recorded.events,2);assert.equal(h.instance.damageTotal,amount);
 assert.match(fs.readFileSync(h.instance.wireFile,'utf8'),/overflow/);assert.equal(h.calls.detach,1);
});
for(const amount of [Infinity,NaN,-1,'100'])test('invalid finite core amount '+String(amount)+' is rejected before journal',async t=>{
 const h=setup(t,{onStart:({agent,hit})=>agent.message.emit({type:'send',payload:{type:'events',events:[{...hit,amount}]}})}),result=await h.instance.run();
 assert.equal(result.complete,false);assert.equal(result.capturedEvents,0);assert.match(result.error,/Invalid finite core damage/);
});
