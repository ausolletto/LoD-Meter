import fs from 'node:fs';
const catalog=JSON.parse(fs.readFileSync('research/native-catalog.json'));
const names=new Map(catalog.classes.flatMap(c=>c.methods.map(m=>[m.rva,c.name+'.'+m.name])));
const files=['research/native-functions.json','research/skills-synergies/native-offline.json'];
for(const p of files){const x=JSON.parse(fs.readFileSync(p));for(const m of (x.methods||x))if(process.argv.slice(2).some(a=>a===m.rva||a===m.name)){console.log('\n'+m.class+'.'+m.name+' '+m.rva);for(const i of m.instructions){if(i.target&&['0x3796b0','0x3799f0'].includes(i.target))continue;console.log(i.rva+' '+i.asm+(i.target?' => '+(names.get(i.target)||i.target):'')+(i.constant?' ; '+JSON.stringify(i.constant):''));}}}
