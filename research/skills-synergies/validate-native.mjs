import fs from 'node:fs';
import crypto from 'node:crypto';
const dir='research/skills-synergies/';
const file=dir+'native-offline.json',doc=JSON.parse(fs.readFileSync(file));
const b=fs.readFileSync(doc.binaryPath),metaPath='E:/SteamLibrary/steamapps/common/Legend of Defenders/Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat',meta=fs.readFileSync(metaPath);
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
if(hash(b)!==doc.sha256)throw Error('binary mismatch');
const expected=JSON.parse(fs.readFileSync('research/native-catalog.json')).hashes;
if(hash(meta)!==expected['Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat'])throw Error('metadata mismatch');
const pe=b.readUInt32LE(60),ss=pe+24+b.readUInt16LE(pe+20),secs=[];
for(let i=0;i<b.readUInt16LE(pe+6);i++){const p=ss+i*40;secs.push({r:b.readUInt32LE(p+12),o:b.readUInt32LE(p+20),n:b.readUInt32LE(p+16)});}
const off=r=>{const s=secs.find(s=>r>=s.r&&r<s.r+s.n);return s?s.o+r-s.r:null;};
// Discard an exploratory mid-function address; retain only function entries used in the research.
doc.methods=doc.methods.filter(m=>!['0x88f800','0x87e6f0'].includes(m.rva));
const symbols=JSON.parse(fs.readFileSync(dir+'targeted-symbols.json'));
for(const f of doc.methods){
 const ci=symbols.classes.findIndex(c=>c.methods.some(m=>m.rva===f.rva));
 if(ci<0)continue;
 const c=symbols.classes[ci],mi=c.methods.findIndex(m=>m.rva===f.rva),m=c.methods[mi];
 f.symbolReference={kind:'native-symbol',file:dir+'targeted-symbols.json',jsonPointer:'/classes/'+ci+'/methods/'+mi};
 f.class=c.name;f.name=m.name;f.nativeAliases=c.methods.filter(m=>m.rva===f.rva).map(m=>c.name+'.'+m.name);
 if(m.nextModuleMethodRva){f.instructions=f.instructions.filter(i=>Number(i.rva)<Number(m.nextModuleMethodRva));f.boundaryNextKnownRva=m.nextModuleMethodRva;}
}
let instructions=0,bytes=0,literals=0;
for(const m of doc.methods)for(const i of m.instructions){const p=off(parseInt(i.rva));if(p===null||!b.subarray(p,p+i.bytes.length).equals(Buffer.from(i.bytes)))throw Error('byte mismatch '+i.rva);instructions++;bytes+=i.bytes.length;if(i.target)i.asm=i.asm.replace(/0x[0-9a-f]+$/i,i.target);if(i.constant){const p=off(parseInt(i.constant.rva));if(p!==null&&p+8<=b.length){i.constant.f64=b.readDoubleLE(p);const token=b.readUInt32LE(p);if((token>>>29)===5&&(token&1)){const idx=(token&0x1fffffff)>>>1;if(idx*8<meta.readUInt32LE(12)){const q=meta.readUInt32LE(8)+idx*8,n=meta.readUInt32LE(q),d=meta.readUInt32LE(q+4),base=meta.readUInt32LE(16);if(d+n<=meta.readUInt32LE(20)){i.constant.text=meta.toString('utf8',base+d,base+d+n);i.constant.textSource='build-matched metadata string literal';i.constant.metadataLiteralIndex=idx;literals++;}}}}}}
doc.metadata={path:metaPath,sha256:hash(meta)};
// Method-definition usage tokens identify wave-event delegates without a live process.
const stringBase=meta.readUInt32LE(24),methodBase=meta.readUInt32LE(48);
for(const f of doc.methods)for(const i of f.instructions)if(i.constant){const p=off(Number(i.constant.rva));if(p===null)continue;const token=b.readUInt32LE(p);if((token>>>29)!==3||!(token&1))continue;const idx=(token&0x1fffffff)>>>1,q=methodBase+idx*36;if(q+36>methodBase+meta.readUInt32LE(52))continue;const n=meta.readUInt32LE(q);i.constant.metadataMethodIndex=idx;i.constant.metadataMethodName=meta.toString('utf8',stringBase+n,meta.indexOf(0,stringBase+n));}
fs.writeFileSync(file,JSON.stringify(doc,null,2)+'\n');
const names=new Map([...JSON.parse(fs.readFileSync('research/native-catalog.json')).classes.flatMap(c=>c.methods.map(m=>[m.rva,c.name+'.'+m.name])),...doc.methods.map(m=>[m.rva,m.class+'.'+m.name])]);
fs.writeFileSync(dir+'native-offline.txt',doc.methods.map(m=>'\n## '+m.class+'.'+m.name+' '+m.rva+'\n'+m.instructions.map(i=>i.rva+' '+i.asm+(i.target?' => '+(names.get(i.target)||i.target):'')+(i.constant?' ; '+JSON.stringify(i.constant):'')).join('\n')).join('\n'));
const result={status:'Confirmed',scope:'Disk byte identity and metadata literal decoding; not semantic proof or live activation.',binarySha256:hash(b),metadataSha256:hash(meta),methods:doc.methods.length,instructions,bytes,decodedLiteralReferences:literals,mismatches:0};
fs.writeFileSync(dir+'native-validation.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
