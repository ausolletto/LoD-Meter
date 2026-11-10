import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const code=fs.readFileSync(new URL('./diagnostic-agent.js',import.meta.url),'utf8');
const targets=[0x729710,0x57c100,0x7c9e00,0x629720,0x68d1d0,0x68d500].map(rva=>({rva,prefix:[0x48]}));
function harness(corrupt=false){
 const hooks=new Map(),messages=[];let detached=0;
 class P {constructor(v){this.v=BigInt(v);}add(v){return new P(this.v+BigInt(v));}sub(v){return new P(this.v-(v instanceof P?v.v:BigInt(v)));}toString(){return '0x'+this.v.toString(16);}readByteArray(n){return new Uint8Array(n).fill(corrupt?0:0x48).buffer;}readS32(){return 1;}readUtf16String(){return '2';}}
 const ptr=v=>new P(v),base=ptr(0x10000000),memory={readS64:()=>({toString:()=> '1000000'})};
 const context={Process:{getModuleByName:name=>name==='kernel32.dll'?{getExportByName:()=>ptr(1)}:{base}},NativeFunction:function(){return ()=>true;},Memory:{alloc:()=>memory},int64:v=>({toString:()=>BigInt.asIntN(64,BigInt(v)).toString()}),Interceptor:{attach:(p,callbacks)=>{hooks.set(Number(p.sub(base).v),callbacks);return {detach(){detached++;}};}},send:r=>messages.push(r),setTimeout:()=>0,Uint8Array};
 vm.createContext(context);vm.runInContext(code,context);
 const start=()=>context.installRewardDiagnostic({sessionId:'test',targets});
 const enter=(rva,args=[],returnRva=0,threadId=1)=>{const invocation={returnAddress:base.add(returnRva),threadId};hooks.get(rva).onEnter?.call(invocation,args);return {leave:value=>hooks.get(rva).onLeave?.call(invocation,ptr(value??0))};};
 return {start,hooks,messages,ptr,enter,detached:()=>detached};
}
test('all prefixes pass before any hook; mismatch installs none',()=>{const h=harness(true);assert.throws(h.start,/prefix differs/);assert.equal(h.hooks.size,0);});
test('only six listeners; lossless amounts; diagnostic IDs never game transaction IDs',()=>{const h=harness();const o=h.start();assert.equal(h.hooks.size,6);h.enter(0x729710,[h.ptr(1),h.ptr(2),h.ptr(9007199254740993n)]).leave(9007199254740991n);const r=h.messages.find(r=>r.phase==='stackable-return');assert.equal(r.requested,'9007199254740993');assert.equal(r.accepted,'9007199254740991');assert.equal(r.resource,'diamonds');assert(r.occurrenceId);assert(!h.messages.some(r=>r.kind==='reward'||r.kind==='capability'));o.stop();assert.equal(h.detached(),6);});
test('nested scopes retain per-thread clamp/commit correlation and distinct occurrences',()=>{const h=harness();h.start();const outer=h.enter(0x57c100);h.enter(0x629720,[h.ptr(100),h.ptr(7)],0x57c467).leave(7);const inner=h.enter(0x7c9e00);h.enter(0x629720,[h.ptr(200),h.ptr(9)],0x7ca004).leave(9);h.enter(0x68d500,[h.ptr(209)],0x7ca055);inner.leave();h.enter(0x68d1d0,[h.ptr(107)],0x57c489);outer.leave();const rows=h.messages.filter(r=>r.phase==='scope-return');assert.equal(rows[0].resource,'gold');assert.equal(rows[1].resource,'exp');assert.notEqual(rows[0].occurrenceId,rows[1].occurrenceId);assert.equal(rows[0].clamps[0].accepted,'9');assert.equal(rows[1].markers[0].postCommitTotal,'107');});
test('unrelated helper calls and UI notifications cannot become commit evidence',()=>{const h=harness();h.start();const s=h.enter(0x57c100);h.enter(0x629720,[h.ptr(1),h.ptr(99)],0x123).leave(99);h.enter(0x68d1d0,[h.ptr(100)],0x123);s.leave();const r=h.messages.find(r=>r.phase==='scope-return');assert.equal(r.clamps.length,0);assert.equal(r.markers.length,0);});
