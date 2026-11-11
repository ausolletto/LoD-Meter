import fs from 'node:fs';
import {applyReference} from './combat-analysis.mjs';
import {replay} from './session.mjs';
if(!process.argv[2])throw Error('Usage: node replay.mjs events.ndjson');
const {snapshot,...recording}=await replay(process.argv[2]);
const reference=process.argv.indexOf('--reference');if(reference>=0)applyReference(snapshot,JSON.parse(fs.readFileSync(process.argv[reference+1],'utf8')));
console.log(JSON.stringify({...snapshot,recording},null,2));
