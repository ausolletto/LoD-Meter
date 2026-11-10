// Candidate RIP-relative xrefs for navigation; validate instructions before citing.
import fs from 'node:fs';
const b=fs.readFileSync('E:/SteamLibrary/steamapps/common/Legend of Defenders/GameAssembly.dll');
const pe=b.readUInt32LE(60),ss=pe+24+b.readUInt16LE(pe+20),sections=[];
for(let j=0;j<b.readUInt16LE(pe+6);j++){const p=ss+j*40;sections.push({name:b.toString('ascii',p,p+8).replace(/\0/g,''),r:b.readUInt32LE(p+12),o:b.readUInt32LE(p+20),n:b.readUInt32LE(p+16)});}
const targets=new Set(process.argv.slice(2).map(Number)),groups=new Map();
for(const s of sections.filter(s=>['.text','il2cpp'].includes(s.name)))for(let p=s.o;p<s.o+s.n-4;p++){
 const target=s.r+p-s.o+4+b.readInt32LE(p);
 if(!targets.has(target))continue;
 let q=p;while(q>s.o+1&&!(b[q-1]===204&&b[q-2]===204))q--;
 const start='0x'+(s.r+q-s.o).toString(16),key=start+':'+target;
 if(!groups.has(key))groups.set(key,{paddingCandidateStart:start,target:'0x'+target.toString(16),displacementRvas:[]});
 groups.get(key).displacementRvas.push('0x'+(s.r+p-s.o).toString(16));
}
console.log(JSON.stringify([...groups.values()],null,2));
