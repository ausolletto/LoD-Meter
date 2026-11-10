import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawn} from 'node:child_process';
import frida from 'frida';
const out='research/skills-synergies/';
const catalog=JSON.parse(fs.readFileSync('research/native-catalog.json'));
const binaryPath='E:/SteamLibrary/steamapps/common/Legend of Defenders/GameAssembly.dll';
const binary=fs.readFileSync(binaryPath);
const sha256=crypto.createHash('sha256').update(binary).digest('hex');
if(sha256!==catalog.hashes['GameAssembly.dll'])throw Error('Build mismatch');
const pe=binary.readUInt32LE(0x3c),count=binary.readUInt16LE(pe+6),opt=binary.readUInt16LE(pe+20);
const sections=Array.from({length:count},(_,i)=>{const p=pe+24+opt+i*40;return {rva:binary.readUInt32LE(p+12),size:binary.readUInt32LE(p+16),offset:binary.readUInt32LE(p+20)};});
const offset=rva=>{const s=sections.find(s=>rva>=s.rva&&rva<s.rva+s.size);return s?s.offset+rva-s.rva:null;};
const methods=catalog.classes.flatMap(c=>c.methods.map(m=>({...m,class:c.name})));
for(const file of ['research/captain-catalog.json','research/resolved-callees.json'])for(const c of JSON.parse(fs.readFileSync(file)).classes||[])for(const m of c.methods||[])if(m.rva&&!methods.some(x=>x.rva===m.rva))methods.push({...m,class:c.name});
const scopedSymbols=JSON.parse(fs.readFileSync(out+'targeted-symbols.json'));
for(const c of scopedSymbols.classes)for(const m of c.methods)if(m.rva){const prior=methods.find(x=>x.rva===m.rva);if(!prior)methods.push({...m,class:c.name});else prior.nextModuleMethodRva=m.nextModuleMethodRva;}
const addresses=[...new Set(methods.map(m=>parseInt(m.rva)).filter(Boolean))].sort((a,b)=>a-b);
const unwindDirectory=pe+24+112+3*8,unwindRva=binary.readUInt32LE(unwindDirectory),unwindSize=binary.readUInt32LE(unwindDirectory+4),unwindOffset=offset(unwindRva),unwindRanges=[];
for(let p=unwindOffset;p<unwindOffset+unwindSize;p+=12)unwindRanges.push({start:binary.readUInt32LE(p),end:binary.readUInt32LE(p+4)});
const refresh=process.argv.includes('--refresh');
const wanted=new Set(process.argv.slice(2).filter(x=>x!=='--refresh'));
if(!wanted.size)throw Error('Specify method names or RVAs');
const selected=methods.filter(m=>wanted.has(m.name)||wanted.has(m.rva));
for(const rva of wanted)if(/^0x/.test(rva)&&!selected.some(m=>m.rva===rva))selected.push({rva,name:'Unresolved_'+rva,class:'Unresolved',parameters:null,returns:null});
const old=fs.existsSync(out+'native-offline.json')?JSON.parse(fs.readFileSync(out+'native-offline.json')).methods:[];
for(const f of old)if(f.class==='Unresolved'){const c=scopedSymbols.classes.find(c=>c.methods.some(m=>m.rva===f.rva));if(c){const m=c.methods.find(m=>m.rva===f.rva);Object.assign(f,{class:c.name,name:m.name,metadataMethodIndex:m.metadataMethodIndex,metadataToken:m.metadataToken});}}
const allStored=['research/native-functions.json','research/native-disassembly.json','research/followup-disassembly.json'].flatMap(p=>JSON.parse(fs.readFileSync(p)));
const constants=new Map(allStored.flatMap(m=>m.instructions.filter(i=>i.constant?.text).map(i=>[i.constant.rva,i.constant.text])));
const child=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{windowsHide:true,stdio:'ignore'});
let session;
try {
 await new Promise((r,j)=>{child.once('spawn',r);child.once('error',j)});
 session=await frida.attach(child.pid);
 const script=await session.createScript(`rpc.exports.decode=function(bytes,rva){const p=Memory.alloc(bytes.length);p.writeByteArray(bytes);let q=p,out=[];while(q.sub(p).toInt32()<bytes.length){try{const i=Instruction.parse(q),o={rva:ptr(rva).add(q.sub(p)).toString(),asm:i.toString(),bytes:Array.from(new Uint8Array(q.readByteArray(i.size)))};for(const op of i.operands||[]){if(op.type==='imm'&&/^(call|j)/.test(i.mnemonic))o.target=ptr(op.value).sub(p).add(rva).toString();if(op.type==='mem'&&op.value.base==='rip')o.constantRva=i.next.add(op.value.disp).sub(p).add(rva).toString();}out.push(o);q=i.next;if(i.mnemonic==='int3')break;}catch(e){break;}}return out;};`);
 await script.load();
 for(const m of selected){
  if(!refresh&&old.some(f=>f.rva===m.rva&&f.class===m.class&&f.name===m.name))continue;
  const start=parseInt(m.rva),knownEnd=m.nextModuleMethodRva?Number(m.nextModuleMethodRva):addresses.find(x=>x>start),p=offset(start);
  const unwind=unwindRanges.find(r=>r.start===start);
  let end=knownEnd&&knownEnd-start<=100000?knownEnd:unwind?.end;
  if(!end&&p!==null)for(let k=1;k<4096;k++)if(binary[p+k]===204&&binary[p+k+1]===204){end=start+k+1;break;}
  if(p===null||!end||end-start>100000)throw Error('Unsafe bounds '+m.rva);
  const instructions=await script.exports.decode([...binary.subarray(p,p+end-start)],start);
  for(const i of instructions){if(i.constantRva){const p=offset(parseInt(i.constantRva));i.constant={rva:i.constantRva,...(p===null?{}:{f32:binary.readFloatLE(p),i32:binary.readInt32LE(p)}),...(constants.has(i.constantRva)?{text:constants.get(i.constantRva),textSource:'existing build-matched runtime dump'}:{})};delete i.constantRva;}}
  const record={...m,boundaryNextKnownRva:'0x'+end.toString(16),instructions};
  const oldIndex=old.findIndex(f=>f.rva===m.rva);if(oldIndex>=0)old[oldIndex]=record;else old.push(record);
 }
 const result={schemaVersion:1,binaryPath,sha256,method:'Offline disk bytes decoded in allocated nonexecuted memory of an isolated helper process; game never attached. Bounds use next known metadata RVA and int3. RIP literal strings are annotated only where existing build-matched dumps captured them.',methods:old};
 fs.writeFileSync(out+'native-offline.json',JSON.stringify(result,null,2)+'\n');
 const names=new Map(methods.map(m=>[m.rva,m.class+'.'+m.name]));
 fs.writeFileSync(out+'native-offline.txt',old.map(m=>'\n## '+m.class+'.'+m.name+' '+m.rva+'\n'+m.instructions.map(i=>i.rva+' '+i.asm+(i.target?' => '+(names.get(i.target)||i.target):'')+(i.constant?' ; '+JSON.stringify(i.constant):'')).join('\n')).join('\n'));
 console.log(JSON.stringify({sha256,decoded:old.map(m=>({class:m.class,name:m.name,rva:m.rva,instructions:m.instructions.length}))}));
} finally {if(session)await session.detach();child.kill();}
