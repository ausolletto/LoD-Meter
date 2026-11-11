// Resolve only scoped types from existing build-matched IL2CPP metadata and module pointers.
import fs from 'node:fs';
import crypto from 'node:crypto';
const root=(process.argv[2]||'').replace(/[\\/]+$/,'')+'/';
if(root==='/'||!process.argv[3])throw Error('Usage: node extract-symbols.mjs GAME_FOLDER NEW_OUTPUT_JSON');
const binaryPath=root+'GameAssembly.dll',metadataPath=root+'Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat';
const b=fs.readFileSync(binaryPath),m=fs.readFileSync(metadataPath),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const expected=JSON.parse(fs.readFileSync('runtime-catalog.json')).hashes;
if(hash(b)!==expected['GameAssembly.dll']||hash(m)!=='730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d')throw Error('Build mismatch');
if(m.readUInt32LE(4)!==31)throw Error('Expected metadata v31');
const pe=b.readUInt32LE(60),base=Number(b.readBigUInt64LE(pe+48)),ss=pe+24+b.readUInt16LE(pe+20),sections=[];
for(let j=0;j<b.readUInt16LE(pe+6);j++){const p=ss+j*40;sections.push({r:b.readUInt32LE(p+12),o:b.readUInt32LE(p+20),n:b.readUInt32LE(p+16)});}
const va2off=va=>{const x=sections.find(x=>va-base>=x.r&&va-base<x.r+x.n);if(!x)throw Error('Unmapped VA');return x.o+va-base-x.r;};
const off2va=o=>{const x=sections.find(x=>o>=x.o&&o<x.o+x.n);if(!x)throw Error('Unmapped offset');return base+x.r+o-x.o;};
const nameOffset=b.indexOf(Buffer.from('Assembly-CSharp.dll\0')),needle=Buffer.alloc(8);needle.writeBigUInt64LE(BigInt(off2va(nameOffset)));
const candidates=[];let p=-1;while((p=b.indexOf(needle,p+1))>=0)candidates.push(p);
if(candidates.length!==1)throw Error('Ambiguous codegen module');
const moduleOffset=candidates[0],methodCount=b.readUInt32LE(moduleOffset+8),arrayVA=Number(b.readBigUInt64LE(moduleOffset+16)),arrayOffset=va2off(arrayVA);
const so=m.readUInt32LE(24),to=m.readUInt32LE(160),ts=m.readUInt32LE(164),mo=m.readUInt32LE(48);
const str=n=>m.toString('utf8',so+n,m.indexOf(0,so+n));
const images=[];for(let p=m.readUInt32LE(168);p<m.readUInt32LE(168)+m.readUInt32LE(172);p+=40)images.push({name:str(m.readUInt32LE(p)),start:m.readUInt32LE(p+8),count:m.readUInt32LE(p+12)});
const managedImage=images.find(x=>x.name==='Assembly-CSharp.dll');if(!managedImage)throw Error('Missing managed image');
const classes=[];
for(let i=managedImage.start;i<managedImage.start+managedImage.count;i++){
 const p=to+i*88,name=str(m.readUInt32LE(p));
 const start=m.readUInt32LE(p+36),count=m.readUInt16LE(p+64),methods=[];
 for(let j=0;j<count;j++){
  const q=mo+(start+j)*36,token=m.readUInt32LE(q+24),slot=(token&0xffffff)-1;
  if((token>>>24)!==6||slot<0||slot>=methodCount)throw Error('Unexpected token '+token);
  const pointerOffset=arrayOffset+slot*8,va=Number(b.readBigUInt64LE(pointerOffset));
  const rva=va?'0x'+(va-base).toString(16):null;
  if(/Gold|Coin|Critical|Commit/.test(str(m.readUInt32LE(q)))||['CombatDamagePipeline','PreparedHit'].includes(name))methods.push({name:str(m.readUInt32LE(q)),rva,flags:m.readUInt16LE(q+28),returnTypeIndex:m.readInt32LE(q+8),parameterCount:m.readUInt16LE(q+34),parameters:Array.from({length:m.readUInt16LE(q+34)},(_,k)=>{const a=m.readUInt32LE(88)+(m.readInt32LE(q+16)+k)*12;return {name:str(m.readUInt32LE(a)),typeIndex:m.readInt32LE(a+8),metadataDefinitionFileOffset:a};}),metadataMethodIndex:start+j,metadataDefinitionFileOffset:q,metadataToken:'0x'+token.toString(16),nativePointerFileOffset:pointerOffset});
 }
 if(methods.length)classes.push({name,metadataTypeIndex:i,metadataDefinitionFileOffset:p,methods});
}
const starts=[...new Set(Array.from({length:methodCount},(_,j)=>Number(b.readBigUInt64LE(arrayOffset+j*8))-base).filter(r=>r>0))].sort((a,b)=>a-b);
for(const c of classes)for(const m of c.methods){const next=starts.find(r=>r>Number(m.rva));m.nextModuleMethodRva=next?'0x'+next.toString(16):null;}
const result={schemaVersion:1,status:'Confirmed',scope:'Scoped symbol identity from metadata token to Assembly-CSharp module method pointer; no runtime behavior inferred.',binaryPath,metadataPath,binarySha256:hash(b),metadataSha256:hash(m),metadataVersion:31,layout:{typeDefinitionSize:88,methodDefinitionSize:36,methodTokenOffset:24},module:{rva:'0x'+(off2va(moduleOffset)-base).toString(16),methodCount,pointerArrayRva:'0x'+(arrayVA-base).toString(16)},classes};
fs.writeFileSync(process.argv[3],JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log('Read-only symbols extracted; no attachment');
