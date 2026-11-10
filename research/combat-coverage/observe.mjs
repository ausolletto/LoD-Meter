import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
import {main as sharedMain,parseArguments} from '../phase51/observe.mjs';
import {buildCombatBundle} from './bundle.mjs';import {ResearchAdapter} from './adapter.mjs';
import {resolvedPath} from '../../storage-guard.mjs';
export const contract=JSON.parse(fs.readFileSync(new URL('native-contract.json',import.meta.url)));
export async function main(argv=process.argv.slice(2)){
 const options=parseArguments(argv);
 if(options.mode!=='help'&&options.mode!=='self-test'&&process.platform==='win32')for(const p of [options.dataDir,options.tempDir])if([p,resolvedPath(p)].some(x=>path.parse(x).root.toLowerCase()!==String.fromCharCode(103,58,92)))throw Error('Combat research requires G: output and temporary paths');
 const result=await sharedMain(argv,{contract,Adapter:ResearchAdapter,buildBundle:buildCombatBundle});return {...result,combatOnly:true,extendedExistingCallbacks:['SimpleEnemy.ProcessIncomingDamageHit','SimpleEnemy.Die'],researchInterceptors:['CombatDamagePipeline.Commit'],goldResearchEnabled:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const r=await main();console.log(JSON.stringify(r,null,2));if(r.complete===false||r.ready===false)process.exitCode=1;if(r.cleanupConfirmed===false)process.exit(1);}catch(e){console.error(e.stack||e.message);process.exitCode=1;}}
