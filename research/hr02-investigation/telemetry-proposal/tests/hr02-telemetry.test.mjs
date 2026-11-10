// Offline only. Every adapter method below operates on JavaScript maps/objects.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHr02Telemetry,float32} from '../research/hr02-telemetry-core.mjs';
const plan=JSON.parse(fs.readFileSync(new URL('../research/hr02-telemetry-plan.json',import.meta.url)));
const bits=n=>{const v=new DataView(new ArrayBuffer(4));v.setFloat32(0,n,true);return v.getUint32(0,true);};
function fixture(options={}){
 const events=[],callbacks=new Map(),actions=[],detached=[];
 const memory=new Map(),targets=new Map();
 const get=(p,o)=>{const key=p+':'+o;if(!memory.has(key))throw Error('Missing mock memory '+key);return memory.get(key);};
 const adapter={
  attestation:{platform:'windows-x64',scalarXmmReaderVerified:true,memoryOnlyReaders:true,pointContextVerified:true,
   lifecycleVerified:true,instrumentationPreservesState:true,siteCoexistenceVerified:true,
   buildHashes:{...plan.buildHashes},evidenceReference:'MOCK ONLY',observerSourceHash:'mock',configHashes:{mock:'mock'}},
  isNullPointer:p=>p===0,pointerText:p=>String(p),readManagedString:p=>get(p,0),isSimpleEnemy:p=>targets.has(p),
  describeTarget:p=>{if(!targets.has(p))throw Error('Unknown mock target');return structuredClone(targets.get(p));},
  readDebugContext:inv=>{if(inv.badContext)throw Error('Mock read failure');return {values:{element:'Fire'},missing:['attacker'],provenance:'mock-memory'};},
  regPointer:(inv,r)=>{if(!(r in inv.reg))throw Error('Missing register '+r);return inv.reg[r];},
  regU32:(inv,r)=>{if(!(r in inv.reg))throw Error('Missing register '+r);return inv.reg[r]>>>0;},
  xmmU32:(inv,r)=>{if(!(r in inv.xmm))throw Error('Missing scalar '+r);return inv.xmm[r];},
  readU32:(p,o)=>get(p,o),readU8:(p,o)=>get(p,o),readPointer:(p,o)=>get(p,o),
  readBytesHex:(p,o,n)=>{const value=get(p,o);assert.equal(value.length,n*2);return value;},
  returnAddressRva:inv=>inv.returnAddressRva,
  bytesAtRva:(rva,n)=>{actions.push('guard:'+rva);return plan.sites.find(s=>s.rva===rva).expectedBytes.slice(0,n);},
  attach:(rva,cb)=>{actions.push('attach:'+rva);if(options.failAt===callbacks.size)throw Error('Mock install failure');callbacks.set(rva,cb);return {detach(){detached.push(rva);}};},
  emit:row=>{events.push(JSON.parse(JSON.stringify(row)));return !options.drop;}
 };
 const config={enabled:true,reviewed:true,hr01Inactive:true,allowPartial:true,captureSessionId:'mock-session',reviewReference:'offline-test'};
 const observer=createHr02Telemetry(adapter,plan,config);
 const site=id=>plan.sites.find(s=>s.id===id);
 const invoke=(id,overrides={})=>{
  const inv={threadId:1,reg:{rcx:'A',rsp:'stack',r8:0,r9:0},xmm:{xmm0:bits(0),xmm1:bits(10)},returnAddressRva:'0x123456',...overrides};
  callbacks.get(site(id).rva).onEnter.call(inv);return inv;
 };
 const leave=inv=>callbacks.get(inv.hr02Frame.site.rva).onLeave.call(inv);
 const enemy=(p,hp,life=p+':1')=>targets.set(p,{enemyLifeId:life,spawnSerial:1,targetInstanceId:17,hp:{bits:bits(hp)}});
 memory.set('stack:40','00'.repeat(40));enemy('A',100);enemy('B',100);
 return {events,callbacks,actions,detached,memory,targets,adapter,config,observer,invoke,leave,enemy,site};
}
const exits=f=>f.events.filter(e=>e.phase==='exit'&&e.siteId==='process-hit');

test('import/factory/default activation are inert',()=>{
 const adapter=new Proxy({}, {get(){throw Error('Adapter touched');}});
 const o=createHr02Telemetry(adapter,plan);
 assert.equal(o.stats().state,'inert');assert.throws(()=>o.install(),/Disabled/);
});
test('all byte guards run before any fake attachment',()=>{
 const f=fixture();f.observer.install();
 assert.equal(f.actions.length,plan.sites.length*2);
 assert.ok(f.actions.slice(0,plan.sites.length).every(a=>a.startsWith('guard:')));
 assert.equal(f.events[0].phase,'capture-ready');assert.equal(f.events[0].coverage,'partial');
 f.observer.dispose();assert.equal(f.detached.length,plan.sites.length);
});
test('build, ABI, coexistence and byte mismatch reject before attachment',()=>{
 for(const mutate of [f=>f.adapter.attestation.buildHashes['GameAssembly.dll']='bad',
  f=>f.adapter.attestation.scalarXmmReaderVerified=false,f=>f.adapter.attestation.siteCoexistenceVerified=false,
  f=>f.adapter.bytesAtRva=()=>[0]]){
  const f=fixture();mutate(f);assert.throws(()=>f.observer.install());assert.equal(f.callbacks.size,0);
 }
});
test('partial install rolls back only owned listeners; no ready event',()=>{
 const f=fixture({failAt:3});assert.throws(()=>f.observer.install(),/Mock install failure/);
 assert.equal(f.detached.length,3);assert.equal(f.observer.stats().state,'failed');
 assert.ok(!f.events.some(e=>e.phase==='capture-ready'));f.observer.dispose();assert.equal(f.detached.length,3);
});
test('nested same-target grandchildren count once, distinct target excluded',()=>{
 const f=fixture();f.observer.install();const a=f.invoke('process-hit');
 f.enemy('A',90);const b=f.invoke('process-hit');f.enemy('A',85);
 const c=f.invoke('process-hit');f.enemy('A',82);f.leave(c);f.enemy('A',80);f.leave(b);
 const d=f.invoke('process-hit',{reg:{rcx:'B',rsp:'stack',r8:0,r9:0}});f.enemy('B',50);f.leave(d);
 f.enemy('A',70);f.leave(a);
 assert.deepEqual(exits(f).map(e=>[e.loss.inclusive,e.loss.childrenInclusive,e.loss.exclusive]),[[3,0,3],[10,3,7],[50,0,50],[30,10,20]]);
 assert.equal(exits(f).at(-1).commitId,null);assert.equal(f.observer.stats().openFrames,0);
 assert.ok(exits(f).every(e=>e.optimizerEligible===false&&e.independentDps===false));
});
test('zero and negative requested values retain entries/exits and original bits',()=>{
 const f=fixture();f.observer.install();
 for(const n of [0,-2]){const a=f.invoke('process-hit',{xmm:{xmm0:bits(n),xmm1:bits(n)}});f.leave(a);}
 assert.deepEqual(exits(f).map(e=>e.loss.exclusive),[0,0]);
 assert.deepEqual(f.events.filter(e=>e.phase==='enter').map(e=>e.values.requested.value),[0,-2]);
});
test('thread stacks stay independent, cross-thread same-lifetime overlap invalidates',()=>{
 const f=fixture();f.observer.install();const a=f.invoke('process-hit');
 const b=f.invoke('process-hit',{threadId:2,reg:{rcx:'B',rsp:'stack',r8:0,r9:0}});
 f.leave(b);assert.equal(exits(f)[0].parentHitId,null);assert.equal(exits(f)[0].loss.valid,true);
 const c=f.invoke('process-hit',{threadId:2});f.enemy('A',90);f.leave(c);f.leave(a);
 assert.ok(exits(f).slice(1).every(e=>!e.loss.valid&&e.loss.exclusive===null));
 assert.ok(f.events.some(e=>e.phase==='concurrent-target'));
});
test('lifetime change invalidates child and parent loss',()=>{
 const f=fixture();f.observer.install();const a=f.invoke('process-hit'),b=f.invoke('process-hit');
 f.enemy('A',50,'A:2');f.leave(b);f.leave(a);
 assert.ok(exits(f).every(e=>e.loss.valid===false&&e.loss.inclusive===null));
});
test('failed stage read taints enclosing hit and still emits matched exits',()=>{
 const f=fixture();f.observer.install();const a=f.invoke('process-hit');
 const b=f.invoke('resolve',{badContext:true});f.leave(b);f.enemy('A',80);f.leave(a);
 assert.ok(f.events.some(e=>e.phase==='observer-error'));assert.equal(exits(f)[0].loss.valid,false);
 assert.equal(f.observer.stats().openFrames,0);
});
test('native return RVA is independent of enclosing stage and point absence stays unknown',()=>{
 const f=fixture();f.observer.install();const a=f.invoke('process-hit');
 const b=f.invoke('resolve',{returnAddressRva:'0x584093'});
 f.invoke('flying-after',{xmm:{xmm7:bits(20)}});f.leave(b);f.leave(a);
 const stage=f.events.find(e=>e.phase==='enter'&&e.siteId==='resolve');
 assert.equal(stage.returnAddressRva,'0x584093');assert.equal(stage.hitId,a.hr02Frame.id);
 const point=f.events.find(e=>e.phase==='point');assert.match(point.observation,/absence is not/);
 assert.equal(point.values.amountAtJoin.bits,'0x41a00000');assert.ok(!f.events.some(e=>e.phase==='skipped'));
});
test('unboxed PreparedHit preserves null source/element separately from inherited context',()=>{
 const f=fixture();f.observer.install();
 for(const [off,value]of [[0,'A'],[8,0],[0x10,bits(12)],[0x18,0],[0x20,0],[0x28,'00'.repeat(48)],[0x60,'ab'.repeat(16)]])f.memory.set('hit:'+off,value);
 for(let off=0x58;off<=0x5f;off++)f.memory.set('hit:'+off,off===0x5b?1:0);
 const c=f.invoke('commit',{reg:{rcx:'hit'}});const a=f.invoke('process-hit');f.leave(a);f.leave(c);
 const row=f.events.find(e=>e.phase==='enter'&&e.siteId==='commit');
 assert.equal(row.prepared.source,null);assert.equal(row.prepared.element,null);assert.equal(row.prepared.direct,true);
 assert.equal(row.prepared.normal,false);assert.equal(row.prepared.damage.value,12);
 assert.equal(row.debugContext.values.element,'Fire');assert.equal(exits(f)[0].commitId,c.hr02Frame.id);
});
test('float32 raw bits preserve NaN/infinities/negative zero; nonfinite HP invalid',()=>{
 assert.deepEqual(float32(0x7fc01234),{bits:'0x7fc01234',value:null,special:'nan'});
 assert.equal(float32(0x80000000).special,'-zero');assert.equal(float32(0xff800000).special,'-infinity');
 assert.throws(()=>float32(-1));const f=fixture();f.observer.install();
 const a=f.invoke('process-hit');f.targets.get('A').hp.bits=0x7fc01234;f.leave(a);
 assert.equal(exits(f)[0].after.hp.special,'nan');assert.equal(exits(f)[0].loss.valid,false);
});
test('transport rejection is counted and checkpointed',()=>{
 const f=fixture({drop:true});f.observer.install();assert.equal(f.observer.stats().transportDrops,1);
 const result=f.observer.checkpoint();assert.equal(result.transportDrops,2);
 assert.equal(f.events.at(-1).transportDrops,1); // checkpoint itself was rejected afterward
});
test('out-of-order exits are invalid; active frames forbid disposal',()=>{
 const f=fixture();f.observer.install();const a=f.invoke('process-hit'),b=f.invoke('process-hit');
 assert.throws(()=>f.observer.dispose(),/open frames/);f.leave(a);f.leave(b);
 assert.equal(f.observer.stats().stackErrors,1);assert.ok(exits(f).every(e=>!e.loss.valid));
});
test('plan has pinned sites, input guards and no invented completion status',()=>{
 assert.equal(plan.activationDefault,false);assert.equal(plan.coverage,'partial');assert.equal(plan.sites.length,63);
 assert.equal(new Set(plan.sites.map(s=>s.rva)).size,63);
 for(const s of plan.sites){assert.ok(s.expectedBytes.length>0);assert.ok(s.source.line>0);assert.match(s.source.sourceSha256,/^[a-f0-9]{64}$/);}
 assert.ok(plan.blockers.some(s=>s.includes('Adjacent sites')));
});
