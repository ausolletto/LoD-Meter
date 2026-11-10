// Disk-only verification. No Frida import, process attachment, game calls or save access.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const game=process.argv[2]||'E:/SteamLibrary/steamapps/common/Legend of Defenders';
const read=name=>JSON.parse(fs.readFileSync(path.join(dir,name)));
const expected=JSON.parse(fs.readFileSync(path.join(dir,'../reward-evidence.json'))).buildHashes;
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const files=Object.fromEntries(Object.keys(expected).map(p=>[p,fs.readFileSync(path.join(game,p))]));
for(const [p,b] of Object.entries(files))assert.equal(digest(b),expected[p],`Build mismatch: ${p}`);
const b=files['GameAssembly.dll'], meta=files[Object.keys(files).find(p=>p.endsWith('.dat'))];
const pe=b.readUInt32LE(60),base=b.readBigUInt64LE(pe+48),sections=[];
for(let n=0;n<b.readUInt16LE(pe+6);n++){const p=pe+24+b.readUInt16LE(pe+20)+n*40;sections.push({rva:b.readUInt32LE(p+12),size:b.readUInt32LE(p+16),offset:b.readUInt32LE(p+20)});}
const offset=r=>{const s=sections.find(s=>r>=s.rva&&r<s.rva+s.size);assert(s,`Unmapped RVA ${r}`);return s.offset+r-s.rva;};
const so=meta.readUInt32LE(24),str=n=>meta.toString('utf8',so+n,meta.indexOf(0,so+n));
const symbols=read('targeted-symbols.json'),native=read('native-offline.json'),catalog=read('catalog-excerpt.json');
assert.equal(native.sha256,digest(b));assert.equal(symbols.binarySha256,digest(b));assert.equal(symbols.metadataSha256,digest(meta));
const anchors=new Map();
for(const c of catalog.classes){
 const td=Array.from({length:meta.readUInt32LE(164)/88},(_,i)=>meta.readUInt32LE(160)+i*88).find(p=>str(meta.readUInt32LE(p))===c.name);
 assert(td!==undefined);
 anchors.set(meta.readInt32LE(td+8),{type:c.name,basis:`${c.name} by-value type definition`,metadataOffset:td});
 for(const f of c.fields||[]){
  const start=meta.readInt32LE(td+32),count=meta.readUInt16LE(td+68);
  for(let j=0;j<count;j++){const p=meta.readUInt32LE(96)+(start+j)*12;if(str(meta.readUInt32LE(p))===f.name){const index=meta.readInt32LE(p+4);if(anchors.has(index))assert.equal(anchors.get(index).type,f.type);anchors.set(index,{type:f.type,basis:`${c.name}.${f.name}`,metadataOffset:p});}}
 }
 for(const known of c.methods||[]){
  const start=meta.readInt32LE(td+36),count=meta.readUInt16LE(td+64);
  for(let j=0;j<count;j++){
   const p=meta.readUInt32LE(48)+(start+j)*36,token=meta.readUInt32LE(p+24);
   const pointer=offset(Number(symbols.module.pointerArrayRva))+((token&0xffffff)-1)*8;
   if(str(meta.readUInt32LE(p))!==known.name||Number(b.readBigUInt64LE(pointer)-base)!==Number(known.rva))continue;
   const put=(index,type,basis)=>{if(anchors.has(index))assert.equal(anchors.get(index).type,type);anchors.set(index,{type,basis,metadataOffset:p});};
   put(meta.readInt32LE(p+8),known.returns,`${c.name}.${known.name} return`);
   for(let k=0;k<(known.parameters||[]).length;k++){const q=meta.readUInt32LE(88)+(meta.readInt32LE(p+16)+k)*12;put(meta.readInt32LE(q+8),known.parameters[k].type,`${c.name}.${known.name} parameter ${k}`);}
  }
 }
}
const verified=[];
const extraSymbols=[];
for(let p=meta.readUInt32LE(168);p<meta.readUInt32LE(168)+meta.readUInt32LE(172);p+=40){
 if(str(meta.readUInt32LE(p))!=='Assembly-CSharp.dll')continue;
 for(let k=meta.readUInt32LE(p+8);k<meta.readUInt32LE(p+8)+meta.readUInt32LE(p+12);k++){
  const td=meta.readUInt32LE(160)+k*88;
  for(let j=0;j<meta.readUInt16LE(td+64);j++){
   const q=meta.readUInt32LE(48)+(meta.readInt32LE(td+36)+j)*36,token=meta.readUInt32LE(q+24),np=offset(Number(symbols.module.pointerArrayRva))+((token&0xffffff)-1)*8;
   const rva=Number(b.readBigUInt64LE(np)-base);if(rva!==0x68d500)continue;
   extraSymbols.push({class:str(meta.readUInt32LE(td)),name:str(meta.readUInt32LE(q)),rva:'0x'+rva.toString(16),static:!!(meta.readUInt16LE(q+28)&16),returns:anchors.get(meta.readInt32LE(q+8))?.type,parameters:Array.from({length:meta.readUInt16LE(q+34)},(_,i)=>{const a=meta.readUInt32LE(88)+(meta.readInt32LE(q+16)+i)*12;return {name:str(meta.readUInt32LE(a)),type:anchors.get(meta.readInt32LE(a+8))?.type};}),prefix:Array.from(b.subarray(offset(rva),offset(rva)+16))});
  }
 }
}
assert.equal(extraSymbols.length,1);assert.equal(extraSymbols[0].name,'CallGoldChangedEvent');assert.equal(extraSymbols[0].parameters[0].type,'System.Int64');
for(const m of native.methods){
 const c=symbols.classes.find(c=>c.methods.some(x=>x.rva===m.rva&&x.name===m.name));assert(c,`Missing symbol ${m.rva}`);
 const sym=c.methods.find(x=>x.rva===m.rva&&x.name===m.name),p=sym.metadataDefinitionFileOffset;
 assert.equal(p,meta.readUInt32LE(48)+sym.metadataMethodIndex*36);
 const methodStart=meta.readInt32LE(c.metadataDefinitionFileOffset+36),methodCount=meta.readUInt16LE(c.metadataDefinitionFileOffset+64);
 assert(sym.metadataMethodIndex>=methodStart&&sym.metadataMethodIndex<methodStart+methodCount);
 assert.equal(sym.flags,meta.readUInt16LE(p+28));assert.equal(sym.returnTypeIndex,meta.readInt32LE(p+8));assert.equal(sym.parameters.length,meta.readUInt16LE(p+34));
 for(let j=0;j<sym.parameters.length;j++){const q=meta.readUInt32LE(88)+(meta.readInt32LE(p+16)+j)*12;assert.equal(sym.parameters[j].name,str(meta.readUInt32LE(q)));assert.equal(sym.parameters[j].typeIndex,meta.readInt32LE(q+8));}
 assert.equal(str(meta.readUInt32LE(p)),m.name);assert.equal(meta.readUInt32LE(p+24),Number(sym.metadataToken));
 assert.equal(Number(b.readBigUInt64LE(sym.nativePointerFileOffset)-base),Number(m.rva));
 assert.equal(str(meta.readUInt32LE(c.metadataDefinitionFileOffset)),c.name);
 let end=Number(m.rva);
 for(const ins of m.instructions){assert.equal(Number(ins.rva),end,`Discontinuous ${m.name}`);const at=offset(end),bytes=Buffer.from(ins.bytes);assert(b.subarray(at,at+bytes.length).equals(bytes),`Byte mismatch ${ins.rva}`);end+=bytes.length;
  // Independently check direct relative branches, not helper-process absolute addresses in asm text.
  const op=bytes[0];let rel=null;if([0xe8,0xe9].includes(op))rel=bytes.readInt32LE(1);else if(op===0xeb||(op>=0x70&&op<=0x7f))rel=bytes.readInt8(1);else if(op===0x0f&&bytes[1]>=0x80&&bytes[1]<=0x8f)rel=bytes.readInt32LE(2);if(rel!==null)assert.equal(end+rel,Number(ins.target));
 }
 verified.push({class:c.name,name:m.name,rva:m.rva,instructions:m.instructions.length,bytesVerified:end-Number(m.rva),static:!!(meta.readUInt16LE(p+28)&16),returns:anchors.get(meta.readInt32LE(p+8))?.type||`unresolved type index ${meta.readInt32LE(p+8)}`,parameters:(sym.parameters||[]).map(x=>({...x,type:anchors.get(x.typeIndex)?.type||`unresolved type index ${x.typeIndex}`}))});
}
// Metadata usage slot -> literal index, checked against the pinned runtime annotations.
const literals=[];
for(const [rva,expectedText] of [['0x41498c0','1'],['0x4156390','2']]){
 const usage=b.readUInt32LE(offset(Number(rva))),index=(usage&0x1fffffff)>>>1,p=meta.readUInt32LE(8)+index*8;
 assert.equal(usage>>>29,5);assert(index*8<meta.readUInt32LE(12));
 const n=meta.readUInt32LE(p),at=meta.readUInt32LE(16)+meta.readUInt32LE(p+4),value=meta.toString('utf8',at,at+n);assert.equal(value,expectedText);
 literals.push({rva,usage:'0x'+usage.toString(16),index,value});
}
const result={status:'static-disk-verification-passed; native-runtime-unverified',checkedAt:new Date().toISOString(),buildHashes:expected,sourceHashes:Object.fromEntries(['native-offline.json','targeted-symbols.json','catalog-excerpt.json'].map(p=>[p,digest(fs.readFileSync(path.join(dir,p)))])),methods:verified,extraSymbols,literals,typeAnchors:Object.fromEntries(anchors),runtimeTransactionsObserved:0,rewardEmittersEnabled:false};
fs.writeFileSync(path.join(dir,'offline-verification.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({status:result.status,methods:verified.length,instructions:verified.reduce((n,m)=>n+m.instructions,0),literals,runtimeTransactionsObserved:0}));
