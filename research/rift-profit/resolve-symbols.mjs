// Resolve only scoped types from existing build-matched IL2CPP metadata and module pointers.
import fs from 'node:fs';
import crypto from 'node:crypto';
const root='E:/SteamLibrary/steamapps/common/Legend of Defenders/';
const binaryPath=root+'GameAssembly.dll',metadataPath=root+'Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat';
const b=fs.readFileSync(binaryPath),m=fs.readFileSync(metadataPath),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const expected={'GameAssembly.dll':'0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069'};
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
const patterns=[/WaveSpawner|Backpack|Otherverse|Rift|Tower|Mine|Mining|Dungeon|GameManager|LevelManager|BattleManager|StageManager|Angel|Pirate|Demon|Currency|Wallet/];
const selectedTypes=new Set(),targetRvas=new Set(['0x7ca150','0x7c1c70','0x59b540','0x729710','0x7283d0','0x67bbe0','0x7c7240','0x7c7df0','0x728880','0x7c80e0','0x629720','0x68d1d0','0x61c560','0x61a970','0x7297e0','0x729e60','0x57c4c0','0x57c100','0x5eee80']);
for(const rva of ['0x87c490','0x87f2c0','0x892ef0','0x898eb0','0x8b1020','0x8b8250','0x8bb630','0x8eea20','0x94b860','0x94be00','0x94e150','0x97d130','0x982020','0x9862e0','0xcfa190','0xcfc700','0x691830','0x691670','0x68fbb0','0x68f9f0'])targetRvas.add(rva);
for(let i=0;i<ts/88;i++){const p=to+i*88;if(patterns.some(re=>re.test(str(m.readUInt32LE(p))))){selectedTypes.add(i);for(let j=0;j<m.readUInt16LE(p+72);j++)selectedTypes.add(m.readUInt32LE(m.readUInt32LE(128)+(m.readUInt32LE(p+48)+j)*4));}}
const classes=[];
for(let i=managedImage.start;i<managedImage.start+managedImage.count;i++){
 const p=to+i*88,name=str(m.readUInt32LE(p));
 const start=m.readUInt32LE(p+36),count=m.readUInt16LE(p+64),methods=[];
 for(let j=0;j<count;j++){
  const q=mo+(start+j)*36,token=m.readUInt32LE(q+24),slot=(token&0xffffff)-1;
  if((token>>>24)!==6||slot<0||slot>=methodCount)throw Error('Unexpected token '+token);
  const pointerOffset=arrayOffset+slot*8,va=Number(b.readBigUInt64LE(pointerOffset));
  const rva=va?'0x'+(va-base).toString(16):null;
  if(selectedTypes.has(i)||targetRvas.has(rva))methods.push({name:str(m.readUInt32LE(q)),rva,flags:m.readUInt16LE(q+28),returnTypeIndex:m.readInt32LE(q+8),parameterCount:m.readUInt16LE(q+34),parameters:Array.from({length:m.readUInt16LE(q+34)},(_,k)=>{const a=m.readUInt32LE(88)+(m.readInt32LE(q+16)+k)*12;return {name:str(m.readUInt32LE(a)),typeIndex:m.readInt32LE(a+8),metadataDefinitionFileOffset:a};}),metadataMethodIndex:start+j,metadataDefinitionFileOffset:q,metadataToken:'0x'+token.toString(16),nativePointerFileOffset:pointerOffset});
 }
 if(methods.length)classes.push({name,metadataTypeIndex:i,metadataDefinitionFileOffset:p,methods});
}
const starts=[...new Set(Array.from({length:methodCount},(_,j)=>Number(b.readBigUInt64LE(arrayOffset+j*8))-base).filter(r=>r>0))].sort((a,b)=>a-b);
for(const c of classes)for(const m of c.methods){const next=starts.find(r=>r>Number(m.rva));m.nextModuleMethodRva=next?'0x'+next.toString(16):null;}
const keep=new Set(['TryConsume','Has','GetCount','GetSpendableCount','get_Map','MarkDirtyAndMaybeSave','TryStartOtherverseDungeon','TrySettleOtherverseVictoryTicket','OnOtherverseBossDead','QueueOtherverseReplayAfterDefeat','OnBossVictory','ShowBossVictoryPanel','OtherverseVictoryRewardsPending','TryStartOtherverseReplay','TryGetBossRuntimeStats','GetBossList']);
for(const c of classes)c.methods=c.methods.filter(m=>keep.has(m.name));classes.splice(0,classes.length,...classes.filter(c=>c.methods.length&&['WaveSpawner','BackpackManager','OtherverseManager'].includes(c.name)));
const result={schemaVersion:1,status:'Confirmed',scope:'Scoped symbol identity from metadata token to Assembly-CSharp module method pointer; no runtime behavior inferred.',binaryPath,metadataPath,binarySha256:hash(b),metadataSha256:hash(m),metadataVersion:31,layout:{typeDefinitionSize:88,methodDefinitionSize:36,methodTokenOffset:24},module:{rva:'0x'+(off2va(moduleOffset)-base).toString(16),methodCount,pointerArrayRva:'0x'+(arrayVA-base).toString(16)},classes};
fs.writeFileSync('research/rift-profit/targeted-symbols.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(classes.map(c=>({name:c.name,methods:c.methods.filter(m=>/Consume|Spend|Remove|Deduct|Start|End|Complete|Win|Lose|Fail|Victory|Cost|Otherverse|Rift|Exit|Replay|Boss/.test(m.name)).map(m=>({name:m.name,rva:m.rva,parameters:m.parameters}))})).filter(c=>c.methods.length),null,2));
