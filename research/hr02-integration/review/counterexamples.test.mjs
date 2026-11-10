// Counterexample reproductions only. Adapter functions are JavaScript fakes.
// No Frida import, native call, game attachment, real hooks or capture file.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {createHr02Telemetry} from './snapshot/research/hr02-telemetry-core.mjs';
const fullPlan=JSON.parse(fs.readFileSync(new URL('./snapshot/research/hr02-telemetry-plan.json',import.meta.url)));
const bits=x=>{const v=new DataView(new ArrayBuffer(4));v.setFloat32(0,x,true);return v.getUint32(0,true);};
function fake(options={}){
 const plan={...fullPlan,sites:fullPlan.sites.filter(s=>['process-hit','resolve'].includes(s.id))},events=[],accepted=[],callbacks=new Map(),attempts=[];let registrations=0;
 const adapter={attestation:{platform:'windows-x64',scalarXmmReaderVerified:true,memoryOnlyReaders:true,pointContextVerified:true,lifecycleVerified:true,instrumentationPreservesState:true,siteCoexistenceVerified:true,buildHashes:{...plan.buildHashes},evidenceReference:'OFFLINE FAKE ONLY',observerSourceHash:'fake',configHashes:{mock:'fake'}},isNullPointer:p=>p===0,pointerText:String,bytesAtRva:(rva,n)=>plan.sites.find(s=>s.rva===rva).expectedBytes.slice(0,n),
  attach(rva,cb){if(options.failAt===registrations)throw Error('fake installation failure');registrations++;callbacks.set(rva,cb);return {detach(){attempts.push(rva);if(options.detachThrows)throw Error('fake detach failure');}};},
  emit(row){events.push(structuredClone(row));if(options.dropReady&&row.phase==='capture-ready')return false;accepted.push(structuredClone(row));return true;},
  regPointer:(inv,r)=>inv.reg[r],regU32:(inv,r)=>inv.reg[r]>>>0,xmmU32:(inv,r)=>inv.xmm[r],returnAddressRva:inv=>inv.returnAddressRva,
  describeTarget:p=>({enemyLifeId:p+':1',spawnSerial:1,targetInstanceId:17,hp:{bits:bits(100)}}),
  readDebugContext:inv=>{if(inv.badContext)throw Error('fake context failure');return {values:{},missing:['actor'],provenance:'FAKE'};},
  readBytesHex:(p,o,n)=>'00'.repeat(n)
 };
 const observer=createHr02Telemetry(adapter,plan,{enabled:true,reviewed:true,hr01Inactive:true,allowPartial:true,captureSessionId:'OFFLINE-FAKE',reviewReference:'MOCK ONLY'});
 const enter=(id,extra={})=>{const inv={threadId:1,reg:{rcx:'A',rsp:'stack',r8:0,r9:0},xmm:{xmm0:bits(10),xmm1:bits(10)},returnAddressRva:'0x123',...extra};callbacks.get(plan.sites.find(s=>s.id===id).rva).onEnter.call(inv);return inv;};
 const exit=inv=>callbacks.get(inv.hr02Frame.site.rva).onLeave.call(inv);
 return {plan,observer,events,accepted,attempts,enter,exit};
}
test('counterexample: rejected readiness barrier still leaves core ready and later rows flagged ready',()=>{const x=fake({dropReady:true});x.observer.install();assert.equal(x.observer.stats().state,'ready');assert.equal(x.observer.stats().transportDrops,1);assert.ok(!x.accepted.some(r=>r.phase==='capture-ready'));const inv=x.enter('process-hit');x.exit(inv);assert.ok(x.accepted.some(r=>r.phase==='enter'&&r.captureReady===true));x.observer.dispose();});
test('counterexample: dispose stops at first throwing fake detach and loses retry tokens',()=>{const x=fake({detachThrows:true});x.observer.install();assert.throws(()=>x.observer.dispose(),/fake detach/);assert.equal(x.attempts.length,1);assert.equal(x.observer.stats().state,'stopped');x.observer.dispose();assert.equal(x.attempts.length,1);});
test('counterexample: failed install rollback also discards failed-detach tokens',()=>{const x=fake({detachThrows:true,failAt:1});assert.throws(()=>x.observer.install(),/fake installation/);assert.equal(x.attempts.length,1);x.observer.dispose();assert.equal(x.attempts.length,1);});
test('counterexample: per-field stage read failure taints hit but stage exit still says incomplete=false',()=>{const x=fake();x.observer.install();const h=x.enter('process-hit'),s=x.enter('resolve',{badContext:true});s.badContext=false;x.exit(s);x.exit(h);const exit=x.events.find(r=>r.phase==='exit'&&r.siteId==='resolve');assert.equal(exit.incomplete,false);assert.ok(x.events.some(r=>r.phase==='observer-error'&&r.siteId==='resolve'));assert.equal(x.events.find(r=>r.phase==='exit'&&r.siteId==='process-hit').loss.valid,false);x.observer.dispose();});
