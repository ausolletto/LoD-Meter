import fs from 'node:fs';import vm from 'node:vm';import {contract} from '../research/phase52/observe.mjs';
const SID='00000000-0000-0000-0000-000000000052';
export function setup({badBytes=false,badAbi=false,maxDepth=64,install=true,failAttachAt=0}={}){
 const mem=new Map(),objects=new Map(),hooks=new Map(),sent=[],events=[],base=0x10000000n;let serial=0;
 class Pointer{
  constructor(n){this.n=BigInt(n);}add(n){return new Pointer(this.n+BigInt(n));}sub(p){return new Pointer(this.n-p.n);}toString(){return '0x'+this.n.toString(16);}isNull(){return this.n===0n;}toInt32(){return Number(BigInt.asIntN(32,this.n));}equals(p){return this.n===p.n;}readFloat(){return objects.get(this.n)??0;}
  readByteArray(n){return Uint8Array.from({length:n},(_,i)=>mem.get(this.n+BigInt(i))??0).buffer;}
  readPointer(){return objects.get(this.n)??new Pointer(0);}readU8(){return objects.get(this.n)??0;}readS32(){return objects.get(this.n)??0;}readUtf16String(){return objects.get(this.n);}
 }
 const ptr=n=>new Pointer(n),string=value=>{const p=ptr(0x900000+serial++*512);objects.set(p.n+16n,value.length);objects.set(p.n+20n,value);return p;};
 for(const g of [...contract.methods.map(m=>({rva:m.rva,bytes:m.prefix})),...contract.guards])g.bytes.forEach((b,i)=>mem.set(base+BigInt(g.rva)+BigInt(i),b));if(badBytes)mem.set(base+BigInt(contract.methods[0].rva),255);
 const game={base:ptr(base),getExportByName:name=>name},api={game,ap:{field:(_,name)=>({isNull:()=>false,type:contract.fields.find(f=>f.name===name)?.type})},classes:new Map(contract.fields.map(f=>[f.className,{}])),method:(c,n)=>{const spec=contract.methods.find(m=>m.className===c&&m.name===n);return {m:spec,address:ptr(base+BigInt(spec.rva)),static:badAbi?!spec.isStatic:spec.isStatic};},field:(c,n)=>contract.fields.find(f=>f.className===c&&f.name===n).offset,type:t=>t,attach:(m,callbacks)=>hooks.set(m.m?m.m.className+'.'+m.m.name:contract.rawHooks.find(r=>m.address.n===base+BigInt(r.rva)).name,callbacks),life:p=>p.toString()+':life',heroId:p=>p.isNull()?null:'hero',now:()=>10,emit:e=>events.push({id:'agent-'+events.length,t:10,...e})};
 const originalAttach=api.attach;let attempts=0;api.attach=(...args)=>{if(++attempts===failAttachAt)throw Error('Injected partial installation');return originalAttach(...args);};
 const context=vm.createContext({NativeFunction:function(name){return name==='il2cpp_method_get_return_type'?m=>m.returns:f=>f.type;},Memory:{allocUtf8String:x=>x},Process:{getCurrentThreadId:()=>1},Interceptor:{flush(){}},send:e=>sent.push(e),int64:s=>({toString:(radix=10)=>BigInt.asIntN(64,BigInt(s)).toString(radix),sub:b=>({toString:()=> (BigInt(s)-BigInt(b.toString())).toString()})}),setTimeout:()=>1,clearTimeout(){},Uint8Array});
 vm.runInContext(fs.readFileSync(new URL('../research/phase52/agent.js',import.meta.url),'utf8')+'\n'+fs.readFileSync(new URL('../research/phase51/agent.js',import.meta.url),'utf8'),context);
 const observer=context.preparePhase51(api,{...contract,sessionId:SID,limits:{...contract.limits,maxDepth}});
 if(install)observer.install();
 const enter=(name,args,caller='0x1')=>{const invocation={threadId:1,returnAddress:ptr(base+BigInt(caller))};hooks.get(name).onEnter?.call(invocation,args);return value=>hooks.get(name).onLeave?.call(invocation,ptr(value??0));};
 const prepared=(critical=true,caller='0x54174e')=>{const p=ptr(0x500000+serial++*1024),target=ptr(0x600000);objects.set(p.n,target);objects.set(p.n+8n,ptr(0));objects.set(p.n+88n,critical?1:0);return {target,leave:enter('CombatDamagePipeline.Commit',[p],caller)};};
 const hp=(target,amount=100)=>{const frame={key:target.toString(),life:'enemy-life'},e={kind:'damage',id:'damage-'+serial++,t:10,amount,actual:true,ownerId:'hero',enemyLifeId:'enemy-life',source:'normal'};observer.beginHp(frame);observer.captureDamage(frame,e);return e;};
 return {observer,hooks,sent,events,enter,prepared,hp,ptr,string,mem,objects,base};
}
