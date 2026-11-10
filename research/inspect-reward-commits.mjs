// Optional metadata/disassembly snapshot. Not imported by capture.mjs or any live agent.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const requiredBuildFiles=['GameAssembly.dll','Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat'];
export function verifyRewardInspectionBuild(gameRoot,expected){
 const hashes={};
 for(const name of requiredBuildFiles){
  if(!/^[a-f0-9]{64}$/.test(expected?.[name]||''))throw Error('Missing expected reward research build hash: '+name);
  hashes[name]=crypto.createHash('sha256').update(fs.readFileSync(path.join(gameRoot,name))).digest('hex');
  if(hashes[name]!==expected[name])throw Error('Game build mismatch; inspection aborted before attach: '+name);
 }
 return hashes;
}
export function inspectionOutputPath(gameRoot,requested){
 const game=fs.realpathSync(gameRoot),pending=[];let parent=path.resolve(requested);
 while(!fs.existsSync(parent)){pending.unshift(path.basename(parent));const next=path.dirname(parent);if(next===parent)throw Error('Output parent cannot be resolved');parent=next;}
 const output=path.join(fs.realpathSync(parent),...pending),relative=path.relative(game,output);
 if(relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))throw Error('Diagnostics must be outside the game directory');
 return output;
}
export async function inspectRewardCommits(args=process.argv.slice(2)){
 if(process.platform!=='win32'||process.arch!=='x64')throw Error('Reward inspection is Windows x64 only; no cloud attachment is supported');
 if(args.length!==3||args[0]!=='--inspect')throw Error('Usage: node research/inspect-reward-commits.mjs --inspect <game-directory> <new-output-directory>');
 const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),gameRoot=path.resolve(args[1]),output=inspectionOutputPath(gameRoot,args[2]);
 // Never place diagnostics under the game directory or overwrite prior evidence.
 if(fs.existsSync(output))throw Error('Use a new output directory; existing evidence will not be overwritten');
 const evidence=JSON.parse(fs.readFileSync(path.join(root,'research/reward-evidence.json'),'utf8'));
 const current=JSON.parse(fs.readFileSync(path.join(root,'runtime-catalog.json'),'utf8'));
 for(const name of requiredBuildFiles)if(current.hashes?.[name]!==evidence.buildHashes[name])throw Error('Research/catalog build disagreement; inspection disabled');
 const buildHashes=verifyRewardInspectionBuild(gameRoot,evidence.buildHashes);
 const {default:frida}=await import('frida');
 const session=await frida.attach('Legend of Defenders.exe');let script;
 try{
  script=await session.createScript(fs.readFileSync(path.join(root,'research/reward-inspection-agent.js'),'utf8'));
  await script.load();const module=await script.exports.identity();
  if(fs.realpathSync(module.path).toLowerCase()!==fs.realpathSync(path.join(gameRoot,'GameAssembly.dll')).toLowerCase())throw Error('Attached module does not match the inspected installation');
  const snapshot=await script.exports.inspect();
  // Recheck on-disk identity before preserving any evidence; this is still not live-income validation.
  verifyRewardInspectionBuild(gameRoot,buildHashes);
  fs.mkdirSync(output,{recursive:true});
  inspectionOutputPath(gameRoot,output);
  const report={schemaVersion:1,diagnosticOnly:true,createdAt:new Date().toISOString(),buildHashes,module,...snapshot};
  fs.writeFileSync(path.join(output,'reward-inspection.json'),JSON.stringify(report,null,2),{flag:'wx'});
  console.log('Saved metadata/disassembly inspection. No hooks installed or reward events emitted.');
 }finally{if(script)await script.unload().catch(()=>{});await session.detach().catch(()=>{});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await inspectRewardCommits();
