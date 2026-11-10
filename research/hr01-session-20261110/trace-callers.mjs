import fs from 'node:fs';
import crypto from 'node:crypto';
import frida from 'frida';
const dir=new URL('./',import.meta.url),hashes=JSON.parse(fs.readFileSync('runtime-catalog.json')).hashes;
for(const [p,h]of Object.entries(hashes))if(crypto.createHash('sha256').update(fs.readFileSync('E:/SteamLibrary/steamapps/common/Legend of Defenders/'+p)).digest('hex')!==h)throw Error('Build mismatch');
let src=fs.readFileSync('live-agent.js','utf8');src=src.slice(0,src.indexOf("heroClass=classes.get('HeroUnit')"));
src+='return traceSummonCallers();}\nrpc.exports={start};\n'+String.raw`
function traceSummonCallers(){
 const sites=[0x8b916c,0x87cb0b,0x8992f6,0x5c7804,0x5c7842,0x5d6f71],wantedStarts=[0x5d2e70,0x5c73a0],best=new Map(),next=new Map(),meta=[];
 const size=Memory.alloc(8);size.writeU64(0);const arr=ap.assemblies(ap.domain(),size);
 for(let i=0;i<size.readU64().toNumber();i++){const im=ap.image(arr.add(i*8).readPointer());for(let j=0;j<ap.count(im).toNumber();j++){const c=ap.klass(im,j);if(ap.namespace(c).readUtf8String()!=='')continue;const it=Memory.alloc(8);it.writePointer(ptr(0));for(;;){const m=ap.methods(c,it);if(m.isNull())break;const p=m.readPointer();if(p.isNull())continue;const n=p.sub(game.base).toUInt32();if(n<0x300000||n>0x1000000)continue;const hit=sites.some(s=>n<=s&&(!best.has(s)||n>best.get(s).n))||wantedStarts.includes(n);if(hit){const item={n,class:ap.name(c).readUtf8String(),name:ap.methodName(m).readUtf8String(),rva:'0x'+n.toString(16),types:Array.from({length:ap.paramCount(m)},(_,k)=>type(ap.param(m,k)))};for(const s of sites)if(n<=s&&(!best.has(s)||n>best.get(s).n))best.set(s,item);if(wantedStarts.includes(n))meta.push(item);}}}}
 const owners=sites.map(s=>({callSite:'0x'+s.toString(16),owner:best.get(s)}));
 const unique=[...new Map([...owners.map(x=>x.owner),...meta].map(m=>[m.rva,m])).values()];
 const functions=unique.filter(m=>m.rva!=='0x5d6bb0').map(m=>{let p=game.base.add(m.n),instructions=[];for(let i=0;i<3000;i++){const ins=Instruction.parse(p),row={rva:p.sub(game.base).toString(),asm:ins.toString(),bytes:Array.from(new Uint8Array(p.readByteArray(ins.size)))};for(const o of ins.operands)if(o.type==='imm'&&/^(call|j)/.test(ins.mnemonic))row.target=ptr(o.value).sub(game.base).toString();instructions.push(row);p=ins.next;if(ins.mnemonic==='int3')break;}return {...m,instructions};});
 return {owners,functions};
}`;
const session=await frida.attach('Legend of Defenders.exe');let s;try{s=await session.createScript(src);await s.load();const result=await s.exports.start();fs.writeFileSync(new URL('native-caller-evidence.json',dir),JSON.stringify({at:new Date().toISOString(),buildHashes:hashes,...result},null,2));console.log(JSON.stringify({owners:result.owners,functions:result.functions.map(f=>({class:f.class,name:f.name,rva:f.rva,instructions:f.instructions.length}))},null,2));}finally{if(s)await s.unload();await session.detach();}
