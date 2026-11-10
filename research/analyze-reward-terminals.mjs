// Offline evidence inventory only: no Frida import, process attachment or game reads.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
const targets=['0x7297e0','0x729e60','0x57c4c0','0x57c100'];
export function summarizeRewardResearch(catalog,functions){
 const methods=(catalog.classes||[]).flatMap(c=>(c.methods||[]).map(m=>({class:c.name,namespace:c.namespace||'',...m})));
 const unique=[...new Map(functions.map(m=>[m.rva,m])).values()];
 return {schemaVersion:1,nativeRewardCaptureEnabled:false,scope:'archived metadata and selected disassemblies; absence is scoped to these inputs',
  targets:targets.map(rva=>({rva,metadataMatches:methods.filter(m=>m.rva===rva),bodyAvailable:unique.some(m=>m.rva===rva&&(m.instructions||[]).length>0),
   callers:unique.flatMap(m=>(m.instructions||[]).filter(i=>i.target===rva&&/^(call|jmp)\b/.test(i.asm)).map(i=>({class:m.class,method:m.name,methodRva:m.rva,at:i.rva,operation:i.asm.split(' ')[0]}))),
   canEnableIncome:false})),
  note:'Neither a method name, a register width, a positive return test nor a visual callback proves actual committed income.'};
}
export function analyzeArchivedResearch(ref){
 const names=['research/native-catalog.json','research/native-functions.json','research/followup-disassembly.json','research/inspect-native.mjs','research/inspect-followup.mjs'];
 const sources=names.map(file=>{const bytes=execFileSync('git',['show',ref+':'+file],{maxBuffer:40*1024*1024});return {file,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),bytes};});
 const catalog=JSON.parse(sources[0].bytes),functions=[...JSON.parse(sources[1].bytes),...JSON.parse(sources[2].bytes)];
 return {researchCommit:ref,buildHashes:catalog.hashes,sources:sources.map(({bytes,...source})=>source),...summarizeRewardResearch(catalog,functions)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const ref=process.argv[2]||'bc353ab5900b3c27728287ebe995c67195df009c';
 const result=analyzeArchivedResearch(ref);console.log(JSON.stringify(result,null,2));
}
