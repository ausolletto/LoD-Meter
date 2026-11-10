import fs from 'node:fs';
const b=fs.readFileSync('E:/SteamLibrary/steamapps/common/Legend of Defenders/GameAssembly.dll');
const pe=b.readUInt32LE(0x3c),opt=pe+24,sect=opt+b.readUInt16LE(pe+20);
const sections=Array.from({length:b.readUInt16LE(pe+6)},(_,i)=>{const p=sect+40*i;return{name:b.toString('ascii',p,p+8).replace(/\0/g,''),rva:b.readUInt32LE(p+12),size:b.readUInt32LE(p+16),offset:b.readUInt32LE(p+20)}});
const pd=sections.find(s=>s.name==='.pdata');
const funcs=[];for(let p=pd.offset;p+12<=pd.offset+pd.size;p+=12){const start=b.readUInt32LE(p),end=b.readUInt32LE(p+4);if(start&&end)funcs.push({start,end});}
const targets=new Set(process.argv.slice(2).map(x=>parseInt(x))),out=[];
for(const text of sections.filter(s=>['.text','il2cpp'].includes(s.name)))for(let p=text.offset;p<text.offset+text.size-5;p++){if(b[p]!==0xe8&&b[p]!==0xe9)continue;const rva=text.rva+p-text.offset,target=rva+5+b.readInt32LE(p+1);if(targets.has(target)){const f=funcs.find(f=>rva>=f.start&&rva<f.end);out.push({candidateCallRva:'0x'+rva.toString(16),target:'0x'+target.toString(16),functionBegin:f?'0x'+f.start.toString(16):null,functionEnd:f?'0x'+f.end.toString(16):null});}}
for(const r of out){const rva=parseInt(r.candidateCallRva),s=sections.find(s=>rva>=s.rva&&rva<s.rva+s.size);let p=s.offset+rva-s.rva;while(p>s.offset&&!(b[p-1]===204&&b[p-2]===204))p--;r.paddingCandidateStart='0x'+(p-s.offset+s.rva).toString(16);}
console.log(JSON.stringify(out,null,2));
