import fs from 'node:fs';
const a=JSON.parse(fs.readFileSync('research/native-disassembly.json')),c=JSON.parse(fs.readFileSync('research/native-catalog.json'));
const names=new Map(c.classes.flatMap(c=>c.methods.map(m=>[m.rva,c.name+'.'+m.name])));
let out='';for(const m of a){out+='\n## '+m.class+'.'+m.name+' '+m.rva+' '+JSON.stringify(m.parameters)+'\n';out+=m.instructions.map(i=>i.rva+' '+i.asm+(i.constant?' ; '+JSON.stringify(i.constant):'')+(i.target?' -> '+(names.get(i.target)||i.target):'')).join('\n')+'\n';}fs.writeFileSync('research/native-disassembly.txt',out);
const selected=process.argv.slice(2);if(selected.length)for(const m of a.filter(m=>selected.includes(m.name)))console.log(out.slice(out.indexOf('\n## '+m.class+'.'+m.name+' '+m.rva),out.indexOf('\n## ',out.indexOf('\n## '+m.class+'.'+m.name+' '+m.rva)+5)>0?out.indexOf('\n## ',out.indexOf('\n## '+m.class+'.'+m.name+' '+m.rva)+5):undefined));
