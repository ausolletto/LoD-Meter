import fs from 'node:fs';import {pathToFileURL} from 'node:url';
import {main as sharedMain} from '../phase51/observe.mjs';
import {ResearchAdapter} from './adapter.mjs';
export const contract=JSON.parse(fs.readFileSync(new URL('native-contract.json',import.meta.url)));
export const main=(argv=process.argv.slice(2))=>sharedMain(argv,{contract,Adapter:ResearchAdapter});
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const r=await main();console.log(JSON.stringify(r,null,2));if(r.complete===false||r.ready===false)process.exitCode=1;if(r.cleanupConfirmed===false)process.exit(1);}catch(e){console.error(e.stack||e.message);process.exitCode=1;}}
