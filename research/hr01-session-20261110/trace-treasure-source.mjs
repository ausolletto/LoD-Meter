import fs from 'node:fs';
import crypto from 'node:crypto';
import frida from 'frida';
const dir=new URL('./',import.meta.url),hashes=JSON.parse(fs.readFileSync('runtime-catalog.json')).hashes;
for(const[p,h]of Object.entries(hashes))if(crypto.createHash('sha256').update(fs.readFileSync('E:/SteamLibrary/steamapps/common/Legend of Defenders/'+p)).digest('hex')!==h)throw Error('Build mismatch');
let src=fs.readFileSync('live-agent.js','utf8');src=src.slice(0,src.indexOf("heroClass=classes.get('HeroUnit')"));
src+='return inspectTreasureSource();}\nrpc.exports={start};\n'+String.raw`
function inspectTreasureSource(){const result=[],size=Memory.alloc(8);size.writeU64(0);const arr=ap.assemblies(ap.domain(),size);
 for(let i=0;i<size.readU64().toNumber();i++){const im=ap.image(arr.add(i*8).readPointer());for(let j=0;j<ap.count(im).toNumber();j++){const c=ap.klass(im,j),name=ap.name(c).readUtf8String();if(ap.namespace(c).readUtf8String()!==''||!(/Treasure/.test(name)||name==='ElementalSummonSpawnUtility'))continue;const it=Memory.alloc(8);it.writePointer(ptr(0));const methods=[];for(;;){const m=ap.methods(c,it);if(m.isNull())break;const n=ap.methodName(m).readUtf8String();if(!/30000031|FireGem|FlameGem/.test(name)&&!/Summon|Opening|Equip|Wave|Battle|Refresh|Apply|Start/.test(n))continue;const address=m.readPointer(),rva=address.isNull()?null:address.sub(game.base).toString();const item={class:name,name:n,rva,types:Array.from({length:ap.paramCount(m)},(_,k)=>type(ap.param(m,k)))};
 if(!address.isNull()&&(/30000031|FireGem|FlameGem/.test(name)||name==='ElementalSummonSpawnUtility'&&['EnqueueOpeningSummons','SpawnOpeningRequestImmediately','TrySpawnCombatSummon'].includes(n))){let p=address;item.instructions=[];for(let k=0;k<2500;k++){const ins=Instruction.parse(p),row={rva:p.sub(game.base).toString(),asm:ins.toString(),bytes:Array.from(new Uint8Array(p.readByteArray(ins.size)))};for(const op of ins.operands)if(op.type==='imm'&&/^(call|j)/.test(ins.mnemonic))row.target=ptr(op.value).sub(game.base).toString();item.instructions.push(row);p=ins.next;if(ins.mnemonic==='int3')break;}}
 methods.push(item);}if(methods.length)result.push({class:name,methods});}}
 return {classes:result};}
`;
const session=await frida.attach('Legend of Defenders.exe');let s;try{s=await session.createScript(src);await s.load();const r=await s.exports.start();fs.writeFileSync(new URL('treasure-source-native.json',dir),JSON.stringify({at:new Date().toISOString(),buildHashes:hashes,...r},null,2));console.log(JSON.stringify(r.classes.map(c=>({class:c.class,methods:c.methods.map(({instructions,...m})=>({...m,instructions:instructions?.length}))})),null,2));}finally{if(s)await s.unload();await session.detach();}
