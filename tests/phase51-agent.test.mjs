import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {contract} from '../research/phase51/observe.mjs';import {ResearchAdapter} from '../research/phase51/adapter.mjs';import {Meter} from '../engine.mjs';
const SID='00000000-0000-0000-0000-000000000051';
function setup({badBytes=false,badAbi=false,maxDepth=64,install=true,failAttachAt=0}={}){
 const mem=new Map(),objects=new Map(),hooks=new Map(),sent=[],events=[],base=0x10000000n;let serial=0;
 class Pointer{
  constructor(n){this.n=BigInt(n);}add(n){return new Pointer(this.n+BigInt(n));}sub(p){return new Pointer(this.n-p.n);}toString(){return '0x'+this.n.toString(16);}isNull(){return this.n===0n;}toInt32(){return Number(BigInt.asIntN(32,this.n));}
  readByteArray(n){return Uint8Array.from({length:n},(_,i)=>mem.get(this.n+BigInt(i))??0).buffer;}
  readPointer(){return objects.get(this.n)??new Pointer(0);}readU8(){return objects.get(this.n)??0;}readS32(){return objects.get(this.n)??0;}readUtf16String(){return objects.get(this.n);}
 }
 const ptr=n=>new Pointer(n),string=value=>{const p=ptr(0x900000+serial++*512);objects.set(p.n+16n,value.length);objects.set(p.n+20n,value);return p;};
 for(const g of [...contract.methods.map(m=>({rva:m.rva,bytes:m.prefix})),...contract.guards])g.bytes.forEach((b,i)=>mem.set(base+BigInt(g.rva)+BigInt(i),b));if(badBytes)mem.set(base+BigInt(contract.methods[0].rva),255);
 const game={base:ptr(base),getExportByName:name=>name},api={game,ap:{field:(_,name)=>({isNull:()=>false,type:contract.fields.find(f=>f.name===name)?.type})},classes:new Map(contract.fields.map(f=>[f.className,{}])),method:(c,n)=>{const spec=contract.methods.find(m=>m.className===c&&m.name===n);return {m:spec,address:ptr(base+BigInt(spec.rva)),static:badAbi?!spec.isStatic:spec.isStatic};},field:(c,n)=>contract.fields.find(f=>f.name===n).offset,type:t=>t,attach:(m,callbacks)=>hooks.set(m.m.className+'.'+m.m.name,callbacks),life:p=>p.toString()+':life',heroId:p=>p.isNull()?null:'hero',now:()=>10,emit:e=>events.push({id:'agent-'+events.length,t:10,...e})};
 const originalAttach=api.attach;let attempts=0;api.attach=(...args)=>{if(++attempts===failAttachAt)throw Error('Injected partial installation');return originalAttach(...args);};
 const context=vm.createContext({NativeFunction:function(name){return name==='il2cpp_method_get_return_type'?m=>m.returns:f=>f.type;},Memory:{allocUtf8String:x=>x},Process:{getCurrentThreadId:()=>1},Interceptor:{flush(){}},send:e=>sent.push(e),int64:s=>({toString:()=>BigInt.asIntN(64,BigInt(s)).toString()}),setTimeout:()=>1,clearTimeout(){},Uint8Array});
 vm.runInContext(fs.readFileSync(new URL('../research/phase51/agent.js',import.meta.url),'utf8'),context);
 const observer=context.preparePhase51(api,{...contract,sessionId:SID,limits:{...contract.limits,maxDepth}});
 if(install)observer.install();
 const enter=(name,args,caller='0x1')=>{const invocation={threadId:1,returnAddress:ptr(base+BigInt(caller))};hooks.get(name).onEnter?.call(invocation,args);return value=>hooks.get(name).onLeave?.call(invocation,ptr(value??0));};
 const prepared=(critical=true,caller='0x54174e')=>{const p=ptr(0x500000+serial++*1024),target=ptr(0x600000);objects.set(p.n,target);objects.set(p.n+8n,ptr(0));objects.set(p.n+88n,critical?1:0);return {target,leave:enter('CombatDamagePipeline.Commit',[p],caller)};};
 const hp=(target,amount=100)=>{const frame={key:target.toString(),life:'enemy-life'},e={kind:'damage',id:'damage-'+serial++,t:10,amount,actual:true,ownerId:'hero',enemyLifeId:'enemy-life',source:'normal'};observer.beginHp(frame);observer.captureDamage(frame,e);return e;};
 return {observer,hooks,sent,events,enter,prepared,hp,ptr,string,mem,base};
}
test('all byte and ABI checks fail before any observer can start',()=>{assert.throws(()=>setup({badBytes:true}),/byte mismatch at 0xcd60c0 expected=\[72,.*observed=\[255,/);assert.throws(()=>setup({badAbi:true}),/ABI mismatch/);});
test('agent is inert until enabled; one native frame annotates existing HP loss exactly once',()=>{
 const h=setup();h.prepared().leave();assert.equal(h.events.length,0);h.observer.enable();const p=h.prepared();h.hp(p.target);assert.equal(h.events.length,0);p.leave();const output=new ResearchAdapter(SID).transform(h.events),m=new Meter();output.forEach(e=>m.ingest(e));assert.equal(m.snapshot().totalDamage,100);assert.equal(m.snapshot().telemetry.crit.rows[0].critHits,1);h.observer.stop();
});
test('sequential and nested HP entries within one PreparedHit remain unsupported',()=>{
 const h=setup();h.observer.enable();const p=h.prepared();h.hp(p.target,40);h.hp(p.target,60);p.leave();assert.equal(h.events.length,2);assert(h.events.every(e=>e.nativeCrit.supported===false));const m=new Meter();new ResearchAdapter(SID).transform(h.events).forEach(e=>m.ingest(e));assert.equal(m.snapshot().totalDamage,100);assert.equal(m.snapshot().telemetry.crit.knownHits,0);
});
test('nested independent PreparedHits retain their own flags and exclusive damage',()=>{
 const h=setup();h.observer.enable();const outer=h.prepared(false),inner=h.prepared(true);h.hp(inner.target,25);inner.leave();h.hp(outer.target,75);outer.leave();const m=new Meter();new ResearchAdapter(SID).transform(h.events).forEach(e=>m.ingest(e));assert.equal(m.snapshot().totalDamage,100);assert.equal(m.snapshot().telemetry.crit.rows[0].critDamage,25);assert.equal(m.snapshot().telemetry.crit.rows[0].knownHits,2);
});
test('unsupported crit call site preserves damage and does not manufacture a flag',()=>{
 const h=setup();h.observer.enable();const p=h.prepared(true,'0x123456');h.hp(p.target);p.leave();assert.equal(h.events[0].nativeCrit.supported,false);
});
test('stop retains buffered HP and marks open scope incomplete',()=>{
 const h=setup();h.observer.enable();const p=h.prepared();h.hp(p.target);h.observer.stop();h.observer.stop();assert.equal(h.events.length,2);assert.equal(h.events[0].amount,100);assert.equal(h.events[0].nativeCrit.supported,false);assert.equal(h.events[1].kind,'loss');
});
test('native wrapper/internal/stackable chain publishes accepted BA Gold with unknown recipient',()=>{
 const h=setup();h.observer.enable();const backpack=h.ptr(300),item=h.string('1');
 const wrapper=h.enter('BackpackManager.Add',[backpack,item,h.ptr(100)],'0x542536');
 const internal=h.enter('BackpackManager.AddInternal',[backpack,item,h.ptr(100)],'0x729800');
 const terminal=h.enter('BackpackManager.AddStackableItem',[backpack,item,h.ptr(100)],'0x7289ed');
 h.enter('WarehouseData.AllowedGain',[h.ptr(0),h.ptr(100)],'0x729792')(80);terminal(80);internal(80);wrapper(80);
 const m=new Meter();new ResearchAdapter(SID).transform(h.events).forEach(e=>m.ingest(e));assert.equal(m.snapshot().telemetry.gold.observedExact,'80');assert.equal(m.snapshot().telemetry.gold.heroes[0].ownerId,null);assert.equal(m.snapshot().telemetry.gold.heroes[0].source,'basic_attack');
});
test('deferred transform/clamp/marker chain yields one currency award, pending drops do not',()=>{
 const h=setup();h.observer.enable();const pending=h.enter('CoinDrop.GrantAndRecycle',[h.ptr(88)]);h.enter('WarehouseData.AllowedGain',[h.ptr(100),h.ptr(20)],'0x7c7b8c')(20);pending();
 const flush=h.enter('CoinGrantUtil.FlushPendingCoinGoldInternal',[]);h.enter('TalentRewardBonusRuntime.ApplyInboundGold',[h.ptr(120),h.string('CoinGrantUtil.FlushPending')],'0x7c9faf')(600);h.enter('WarehouseData.AllowedGain',[h.ptr(1000),h.ptr(600)],'0x7ca004')(600);h.enter('UIEventHandeler.CallGoldChangedEvent',[h.ptr(1600)],'0x7ca055')();flush();
 const m=new Meter();new ResearchAdapter(SID).transform(h.events).forEach(e=>m.ingest(e));assert.equal(m.snapshot().telemetry.gold.observedExact,'600');assert.equal(m.snapshot().telemetry.gold.sources.find(r=>r.source==='unknown').observedExact,'600');assert.equal(m.snapshot().telemetry.gold.perMinute,null);
});
test('Cow staging records handling separately and never credits the staged request',()=>{
 const h=setup();h.observer.enable();h.enter('CowStageManager.TryStageCowCombatGold',[h.ptr(22),h.ptr(100)],'0x5424a1')(1);const m=new Meter();new ResearchAdapter(SID).transform(h.events).forEach(e=>m.ingest(e));assert.equal(m.snapshot().telemetry.gold.observedExact,null);assert.equal(h.events[0].nativeEvidence.handled,true);
});
test('scope overflow sends fatal without permitting continued observation',()=>{
 const h=setup({maxDepth:1});h.observer.enable();h.prepared();h.prepared();assert.equal(h.sent[0].type,'phase51-fatal');
});

test('bounded HP overflow preserves all damage with unknown crit and an explicit loss',()=>{
 const h=setup();h.observer.enable();const p=h.prepared();for(let i=0;i<85;i++)h.hp(p.target,1);p.leave();h.observer.stop();
 const damage=h.events.filter(e=>e.kind==='damage');assert.equal(damage.length,85);assert(damage.every(e=>e.nativeCrit.supported===false));assert.equal(h.events.filter(e=>e.kind==='loss').length,1);
 const m=new Meter();new ResearchAdapter(SID).transform(h.events).forEach(e=>m.ingest(e));assert.equal(m.snapshot().totalDamage,85);assert.equal(m.snapshot().quality.complete,false);assert.equal(m.snapshot().telemetry.crit.knownHits,0);
});
test('partial installation retains a stoppable observer and cannot be retried',()=>{
 const h=setup({install:false,failAttachAt:3});assert.equal(h.hooks.size,0);assert.throws(()=>h.observer.install(),/partial installation/);assert.equal(h.hooks.size,2);assert.throws(()=>h.observer.enable(),/not installed/);h.observer.stop();assert.throws(()=>h.observer.install(),/cannot be repeated/);assert.throws(()=>h.observer.enable(),/stopped/);
});
