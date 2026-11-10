// Read immutable, allowlisted publication bytes for the GitHub connector.
import fs from 'node:fs';
const dir='research/skills-synergies/',[file,indexText]=process.argv.slice(2);
const manifest=JSON.parse(fs.readFileSync(dir+'PUBLICATION_MANIFEST.json'));
if(!manifest.files.some(e=>e.file===file)&&file!==dir+'PUBLICATION_MANIFEST.json')throw Error('Not an approved publication file');
const index=Number(indexText);if(!Number.isSafeInteger(index)||index<0)throw Error('Invalid chunk');
const b=fs.readFileSync(dir+'.publication-snapshot/'+file),chunk=150000,offset=index*chunk;
if(offset>=b.length)throw Error('Chunk beyond file');
process.stdout.write(b.subarray(offset,offset+chunk).toString('base64'));
