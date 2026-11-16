// Read-only desktop readiness check. Never imports Frida, creates a recording,
// installs observers or treats a configuration refresh as native compatibility.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {captureOptions} from './runtime-config.mjs';
import {diskSpace,resolvedPath,storagePolicy} from './storage-guard.mjs';
import {inspectWindowsTarget,verifyTarget,acquireObserverLease,assertPriorCleanup,captureHistoryRoot} from './target-guard.mjs';

const metadata='Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat';
// Recognition only. Only the shipped runtime catalog authorizes a build.
const knownBuilds=[
  {steamBuildId:'26540892',assemblySha256:'0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069',metadataSha256:'730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d'},
  {steamBuildId:'26682698',assemblySha256:'98084d57903ee1980de17aee2d3a09adf1d3d803c58ad686e82882f1e5a38462',metadataSha256:'7aa186daa067c634920e57d1fcc149af9e1f3a84dc48bb062b65a23585bda032'}
];
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function describeBuild(hashes){
  const assemblySha256=hashes['GameAssembly.dll'],metadataSha256=hashes[metadata];
  const known=knownBuilds.find(b=>b.assemblySha256===assemblySha256&&b.metadataSha256===metadataSha256);
  return {steamBuildId:known?.steamBuildId??null,assemblySha256,metadataSha256};
}
export function inspectCaptureBuild(gameRoot,catalog){
  const hashes=catalog?.hashes;
  if(!hashes||!['GameAssembly.dll',metadata].every(k=>/^[a-f0-9]{64}$/i.test(hashes[k]??'')))throw Error('Shipped capture catalog is missing its required SHA-256 fingerprints.');
  const supportedBuild=describeBuild(hashes),observed={},files=[];
  for(const [relative,expected] of Object.entries(hashes)){
    const file=path.join(gameRoot,relative),before=fs.statSync(file),actual=sha(file),after=fs.statSync(file);
    if(before.size!==after.size||before.mtimeMs!==after.mtimeMs)throw Error('Game file changed while checking: '+relative);
    observed[relative]=actual;files.push({file:relative,expected,observed:actual,matches:actual===expected});
  }
  const installedBuild=describeBuild(observed),matches=files.every(f=>f.matches);
  return {matches,installedBuild,supportedBuild,files};
}

export async function checkCaptureReadiness(options,adapters={}){
  const checks=[],result={schemaVersion:1,checkedAt:new Date().toISOString(),canStart:false,gameAttached:false,installedBuild:null,supportedBuild:null,checks,
    limitations:['This check does not attach to the game or approve an attachment.','Disk compatibility does not prove in-memory signatures, successful cleanup or complete damage/critical-hit coverage. The collector repeats its guards at startup.','Research reward and critical-hit hooks remain disabled.']};
  const check=async(id,label,operation)=>{try{const value=await operation();checks.push({id,label,status:'pass',message:value?.message??'Passed',...(value?.details?{details:value.details}:{})});return value;}catch(error){checks.push({id,label,status:'fail',message:error.message});return null;}};
  await check('build','Game build compatibility',()=>{
    const catalog=adapters.catalog??JSON.parse(fs.readFileSync(path.join(options.root,'runtime-catalog.json'),'utf8'));
    const build=(adapters.inspectBuild??inspectCaptureBuild)(options.gameRoot,catalog);
    result.installedBuild=build.installedBuild;result.supportedBuild=build.supportedBuild;
    if(!build.matches){checks.push({id:'fingerprints',label:'Game file fingerprints',status:'fail',message:'Installed files differ from the capture adapter.',details:build.files});throw Error('Installed build '+(build.installedBuild.steamBuildId??'unrecognized')+' is not supported by this capture adapter (build '+(build.supportedBuild.steamBuildId??'unrecognized')+'). Native methods and fields must be revalidated; the updated knowledgebase alone does not enable capture.');}
    return {message:'Both critical game files match the shipped capture adapter.',details:build.files};
  });
  const target=await check('target','Running game and observer conflicts',async()=>{
    const target=(adapters.verifyTarget??verifyTarget)(await (adapters.inspectTarget??inspectWindowsTarget)(options.parentPid),options.gameRoot,{parentPid:options.parentPid});
    return {target,message:'One matching game process; no detected conflicting observer.',details:{pid:target.pid,startedAt:target.startedAt,path:target.path}};
  });
  if(target)await check('cleanup','Previous capture cleanup',()=>({message:'No unconfirmed cleanup for this game process.',details:(adapters.assertPriorCleanup??assertPriorCleanup)(target.target,options.historyRoot??captureHistoryRoot(options.dataDir))}));
  else checks.push({id:'cleanup',label:'Previous capture cleanup',status:'fail',message:'Cannot establish cleanup eligibility without a verified running game process.'});
  await check('storage','Recording and temporary storage',()=>{
    const policy=options.policy??storagePolicy(),space=adapters.diskSpace??diskSpace;
    const paths=[options.dataDir,options.tempDir];if(options.systemRoot)paths.push(options.systemRoot);
    const rows=paths.map(p=>space(p)),requiredBytes=policy.minFreeBytes+policy.maxSessionBytes;
    result.storage={paths:rows,requiredBytes,policy};
    const low=rows.filter(row=>row.availableBytes<requiredBytes);
    if(low.length)throw Error('Insufficient free space on '+low.map(row=>row.path).join(', ')+'. Each volume requires '+Math.ceil(requiredBytes/1024/1024)+' MiB free.');
    if((adapters.exists??fs.existsSync)(options.tempDir))throw Error('Session temporary folder already exists; choose a fresh session.');
    return {message:'Recording, helper temp and system volumes meet the capture storage threshold.',details:result.storage};
  });
  await check('paths','Fresh session output',()=>{
    if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(options.sessionId??''))throw Error('A fresh session UUID is required.');
    for(const prefix of ['capture-','journal-'])for(const suffix of ['.ndjson','.ndjson.session.json'])if((adapters.exists??fs.existsSync)(path.join(options.dataDir,prefix+options.sessionId+suffix)))throw Error('Session output already exists; recordings will not be overwritten.');
    const resolve=adapters.resolvedPath??resolvedPath;
    result.paths={dataDir:resolve(options.dataDir),tempDir:resolve(options.tempDir)};
    return {message:'Fresh session names; no existing recording will be overwritten.',details:result.paths};
  });
  for(const [id,label,port] of [['observer_port','Observer lock',39617],['viewer_port','Private viewer port',options.port]])await check(id,label,async()=>{
    if(!Number.isInteger(port)||port<1||port>65535||id==='viewer_port'&&port===39617)throw Error('Invalid or conflicting '+label.toLowerCase()+' port.');
    const lease=await (adapters.acquireLease??acquireObserverLease)({port});
    await lease.release();
    return {message:'Port '+port+' is available now; startup will reserve it again.'};
  });
  result.canStart=checks.length>0&&checks.every(c=>c.status==='pass');
  return result;
}

export async function main(env=process.env){
  const root=path.dirname(fileURLToPath(import.meta.url)),options=captureOptions(root,env);
  return checkCaptureReadiness({...options,root,tempDir:path.resolve(env.LOD_TEMP_DIR||path.join(options.dataDir,'temp-'+options.sessionId)),
    historyRoot:env.LOD_CAPTURE_HISTORY_ROOT,systemRoot:process.platform==='win32'?env.SystemRoot:null,
    policy:storagePolicy({minFreeMiB:env.LOD_MIN_FREE_MIB,maxSessionMiB:env.LOD_MAX_SESSION_MIB,maxTempMiB:env.LOD_MAX_TEMP_MIB})});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{const result=await main();console.log(JSON.stringify(result));process.exitCode=result.canStart?0:2;}
  catch(error){console.log(JSON.stringify({schemaVersion:1,checkedAt:new Date().toISOString(),canStart:false,gameAttached:false,checks:[{id:'configuration',label:'Capture configuration',status:'fail',message:error.message}]}));process.exitCode=2;}
}
