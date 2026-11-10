import fs from 'node:fs';
const [rva,from,to]=process.argv.slice(2);
const catalog=JSON.parse(fs.readFileSync('research/native-catalog.json'));
const names=new Map(catalog.classes.flatMap(c=>c.methods.map(m=>[m.rva,c.name+'.'+m.name])));
const methods=new Map();
for(const p of ['research/native-functions.json','research/skills-synergies/native-offline.json']){
 const d=JSON.parse(fs.readFileSync(p));for(const m of d.methods||d)methods.set(m.rva,m);
}
const m=methods.get(rva);if(!m)throw Error('Decode missing function '+rva);
console.log(m.class+'.'+m.name+' '+m.rva);
for(const i of m.instructions){
 if(from&&Number(i.rva)<Number(from)||to&&Number(i.rva)>Number(to))continue;
 if(['0x3796b0','0x3799f0'].includes(i.target))continue;
 console.log(i.rva+' '+i.asm+(i.target?' => '+(names.get(i.target)||i.target):'')+(i.constant?' ; '+JSON.stringify(i.constant):''));
}
