import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import vm from 'node:vm';import {fileURLToPath,pathToFileURL} from 'node:url';
import {CaptureLifecycle} from '../../capture-lifecycle.mjs';
import {verifyBuild,verifyTarget,checkFilesUnchanged,inspectWindowsTarget,acquireObserverLease,assertPriorCleanup,captureHistoryRoot} from '../../target-guard.mjs';
import {buildResearchBundle} from './bundle.mjs';
import {ResearchAdapter} from './adapter.mjs';
import {openJournal,writeAll} from '../../journal.mjs';
import {StorageGuard,storagePolicy,configureProcessTemp,resolvedPath} from '../../storage-guard.mjs';
import {deliverEvents} from '../../server.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
export const contract=JSON.parse(fs.readFileSync(new URL('native-contract.json',import.meta.url)));
function resolvedDestination(file){let parent=file;const parts=[];while(!fs.existsSync(parent)){const next=path.dirname(parent);if(next===parent)break;parts.unshift(path.basename(parent));parent=next;}return path.join(fs.realpathSync(parent),...parts);}

export function parseArguments(argv){
 const booleans=new Set(['--prepare','--check-process','--attach','--acknowledge-research-only','--self-test']),values=new Set(['--game-root','--output','--session','--seconds','--max-events','--temp-dir','--min-free-mib','--max-session-mib','--max-temp-mib']);const args={};
 for(let i=0;i<argv.length;i++){const key=argv[i];if(key in args)throw Error('Duplicate argument '+key);if(booleans.has(key))args[key]=true;else if(values.has(key)){if(!argv[i+1]||argv[i+1].startsWith('--'))throw Error('Missing argument '+key);args[key]=argv[++i];}else throw Error('Unknown argument '+key);}
 if(args['--self-test']){if(argv.length!==1)throw Error('Self-test cannot attach');return {mode:'self-test'};}
 if(!argv.length)return {mode:'help'};
 if(!!args['--prepare']===!!args['--attach'])throw Error('Choose exactly one of --prepare or --attach');
 if(args['--attach']&&!args['--acknowledge-research-only'])throw Error('Attachment requires explicit --acknowledge-research-only after user approval');
 if(!args['--game-root']||!args['--output']||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(args['--session']||''))throw Error('Explicit game root, NEW output folder and session UUID required');
 if(Number(args['--seconds'])!==60||Number(args['--max-events'])!==150000)throw Error('This reviewed plan requires --seconds 60 --max-events 150000');
 const gameRoot=path.resolve(args['--game-root']),dataDir=path.resolve(args['--output']);
 const relative=path.relative(resolvedDestination(gameRoot),resolvedDestination(dataDir));if(!relative||!relative.startsWith('..')&&!path.isAbsolute(relative))throw Error('Research output cannot be inside the game installation');
 if(fs.existsSync(dataDir))throw Error('Output folder exists; preserve it and choose a NEW folder');
 const tempDir=path.resolve(args['--temp-dir']||path.join(dataDir,'temp'));
 const tempRelative=path.relative(resolvedDestination(gameRoot),resolvedDestination(tempDir));
 if(!tempRelative||!tempRelative.startsWith('..')&&!path.isAbsolute(tempRelative))throw Error('Research temp cannot be inside the game installation');
 if(fs.existsSync(tempDir)||resolvedPath(tempDir)===resolvedPath(dataDir))throw Error('Use a fresh dedicated temp folder distinct from output');
 const policy=storagePolicy({minFreeMiB:args['--min-free-mib'],maxSessionMiB:args['--max-session-mib'],maxTempMiB:args['--max-temp-mib']});
 return {mode:args['--attach']?'attach':'prepare',checkProcess:!!args['--check-process'],gameRoot,dataDir,tempDir,policy,sessionId:args['--session'],durationMs:60000,port:0,parentPid:process.ppid,maxPending:10000,batchSize:500,pumpMs:100,monitorMs:2000,hashes:contract.hashes};
}

export class ResearchLifecycle extends CaptureLifecycle {
 constructor(options,adapters){super(options,adapters);this.research=new (options.researchAdapter??ResearchAdapter)(options.sessionId,(options.researchContract??contract).limits);this.researchFailed=false;this.wireBytes=0;
  this.adapters={...adapters,openRaw:(file,opts)=>{
   this.wireIO=opts.io??fs;this.wireFile=path.join(options.dataDir,'research-wire-'+options.sessionId+'.ndjson');this.wire=this.wireIO.openSync(this.wireFile,'wx');
   let raw;try{this.writeWire({type:'research-manifest',sessionId:options.sessionId,hashes:(options.researchContract??contract).hashes,phase:options.researchContract?.phase??(options.researchContract?.phase52?'phase52':'phase51')});this.manifest.update({research:{wireFile:this.wireFile,limits:(options.researchContract??contract).limits,phase:options.researchContract?.phase??(options.researchContract?.phase52?'phase52':'phase51'),productionEnabled:false}});raw=(adapters.openRaw??openJournal)(file,opts);}catch(error){fs.closeSync(this.wire);this.wire=null;throw error;}
   return {...raw,close:()=>{try{if(this.wire!==null){try{fs.fsyncSync(this.wire);}finally{fs.closeSync(this.wire);this.wire=null;}}}finally{raw.close();}}};
  }};
 }
 writeWire(message){if(this.wirePoisoned)throw Error(this.wirePoisoned);const bytes=Buffer.from(JSON.stringify(message)+'\n');try{if(bytes.length>4*1024*1024||this.wireBytes+bytes.length>128*1024*1024)throw Error('Native wire byte limit');writeAll(this.wireIO??fs,this.wire,bytes);fs.fsyncSync(this.wire);this.wireBytes+=bytes.length;}catch(error){this.wirePoisoned='Native wire incomplete: '+error.message;throw error;}}
 message(message){
  try{this.writeWire(message);}catch(error){this.researchFailed=true;this.requestStop('fatal','Native evidence journal failure: '+error.message);return;}
  if(message.type==='send'&&message.payload?.type==='phase51-fatal'){this.researchFailed=true;this.requestStop('fatal','Research agent: '+message.payload.error);return;}
  if(message.type==='send'&&message.payload?.type==='phase51-stop'){this.requestStop('completed','Research 60-second duration elapsed');return;}
  if(message.type==='send'&&message.payload?.type==='events'){
   if(this.researchFailed)return;
   try{const events=this.research.transform(message.payload.events);super.message({type:'send',payload:{type:'events',events}});}
   catch(error){this.researchFailed=true;this.requestStop('fatal','Research evidence rejected: '+error.message);}
   return;
  }
  super.message(message);
 }
}

export function windowsAdapters(frida,options){
 const activeContract=options.researchContract??contract;
 return {
  cancellable:()=>frida.current===null?undefined:new (frida.current??frida).Cancellable(),acquireLease:()=>acquireObserverLease(),
  preflight:async()=>{const {observers,...target}=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{parentPid:options.parentPid});assertPriorCleanup(target,captureHistoryRoot(options.dataDir));return {target,files:verifyBuild(path.dirname(target.path),activeContract.hashes)};},
  attach:(pid,cancel)=>(frida.current??frida).attach(pid,{},cancel),
  verifyAttached:async(verified,attached)=>{const current=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached,checkInstrumentation:false,parentPid:options.parentPid});const assembly=attached.modules.find(m=>m.name.toLowerCase()==='gameassembly.dll');return {pid:current.pid,startedAt:current.startedAt,files:verifyBuild(path.dirname(assembly.path),activeContract.hashes),basis:'Phase 4 attached PID/module and on-disk SHA-256; research agent also verifies live signatures/layout/bytes before hooks'};},
  monitor:async(verified,probe)=>{checkFilesUnchanged(verified.files);verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached:await probe.exports.identity(),checkInstrumentation:false,parentPid:options.parentPid});},
  verifyRestored:async(verified,probe)=>{checkFilesUnchanged(verified.files);verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached:await probe.exports.identity(),checkInstrumentation:false,parentPid:options.parentPid});return compareNativeRestoration(await probe.exports.readCode(restorationRanges(activeContract).map(g=>({rva:g.rva,length:g.bytes.length}))),activeContract);},
  deliver:deliverEvents,
  log:message=>console.log(message)
 };
}

export function restorationRanges(contract=phase51Contract){return [...contract.methods.map(m=>({rva:m.rva,bytes:m.prefix})),...contract.guards];}
export function compareNativeRestoration(rows,contract=phase51Contract){
 const ranges=restorationRanges(contract);if(!Array.isArray(rows)||rows.length!==ranges.length)throw Error('Incomplete native restoration response');
 const mismatches=[];for(let i=0;i<ranges.length;i++){const g=ranges[i],r=rows[i];if(r?.rva!==g.rva||!Array.isArray(r.observed)||r.observed.length!==g.bytes.length||r.observed.some(b=>!Number.isInteger(b)||b<0||b>255))throw Error('Invalid native restoration range');if(g.bytes.some((b,j)=>b!==r.observed[j]))mismatches.push({rva:g.rva,expected:g.bytes,observed:r.observed});}
 return {phase:'after-observation-script-unload',ok:mismatches.length===0,rangesChecked:ranges.length,mismatches,methodBytes:rows.slice(0,contract.methods.length)};
}

const phase51Contract=contract;
export async function main(argv=process.argv.slice(2),settings={}){
 const contract=settings.contract??phase51Contract;
 const options={...parseArguments(argv),researchContract:contract,researchAdapter:settings.Adapter??ResearchAdapter};
 if(options.mode==='help'){console.log('Prepared research host. No attachment. See docs/PHASE51_RESEARCH_TEST.md. Use --prepare for disk-only verification; --attach requires separate explicit approval and acknowledgement.');return {preparedOnly:true,gameAttached:false};}
 const bundle=(settings.buildBundle??buildResearchBundle)(root,{...contract,sessionId:options.sessionId||'00000000-0000-0000-0000-000000000051'});new vm.Script(bundle.source); // syntax only: never evaluates native code
 if(options.mode==='self-test')return {passed:true,gameAttached:false,productionEnabled:false,compiledResearchBundle:true,hooks:contract.methods.length};
 const files=verifyBuild(options.gameRoot,contract.hashes);
 const storage=new StorageGuard(options);
 const plan={sessionId:options.sessionId,output:options.dataDir,temp:options.tempDir,storagePolicy:options.policy,storageVolumes:storage.preflight(),seconds:60,maxEvents:150000,maxEvidence:contract.limits.maxEvidence,guardRanges:contract.guards.length,buildHashes:contract.hashes,agentSha256:crypto.createHash('sha256').update(bundle.source).digest('hex'),hooks:contract.methods.map(m=>({class:m.className,name:m.name,rva:m.rva,parameters:m.parameters,returns:m.returns,static:m.isStatic})),productionEnabled:false,gameAttached:false};
 if(options.mode==='prepare'){
  if(options.checkProcess){plan.ready=true;plan.preflightErrors=[];
   try{const target=await inspectWindowsTarget(options.parentPid);plan.target={pid:target.pid,startedAt:target.startedAt,path:target.path,assembly:target.modules.find(m=>m.name.toLowerCase()==='gameassembly.dll'),knownInstrumentation:target.modules.filter(m=>/frida.*(?:agent|gadget)|MonoDataCollector/i.test(m.name)).map(m=>m.name)};verifyTarget(target,options.gameRoot,{parentPid:options.parentPid});plan.cleanupHistory=assertPriorCleanup(target,captureHistoryRoot(options.dataDir));}catch(error){plan.ready=false;plan.preflightErrors.push(error.message);}
   for(const port of [39617,0])try{const lease=await acquireObserverLease({port});await lease.release();(plan.availablePorts??=[]).push(port===0?'ephemeral viewer':port);}catch(error){plan.ready=false;plan.preflightErrors.push('Port '+port+': '+error.message);}
  }return plan;
 }
 if(process.platform!=='win32'||process.arch!=='x64')throw Error('Research attachment requires Windows x64');
 fs.mkdirSync(path.dirname(options.dataDir),{recursive:true});fs.mkdirSync(options.dataDir); // atomically claim a NEW output folder
 configureProcessTemp(options.tempDir);
 // Importing this module or preparing a plan can never import/attach Frida.
 const frida={current:null},adapters=windowsAdapters(frida,options);
 adapters.initialize=async()=>{frida.current=(await import('frida')).default;};
 const lifecycle=new ResearchLifecycle({...options,storage,agentFiles:bundle.agentFiles,agentSource:bundle.source},adapters);
 const stop=()=>lifecycle.requestStop(),fail=error=>lifecycle.requestStop('fatal','Research host error: '+(error?.stack??error));
 process.on('SIGINT',stop);process.on('SIGTERM',stop);process.on('uncaughtException',fail);process.on('unhandledRejection',fail);
 try{return await lifecycle.run();}finally{process.off('SIGINT',stop);process.off('SIGTERM',stop);process.off('uncaughtException',fail);process.off('unhandledRejection',fail);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const result=await main();console.log(JSON.stringify(result,null,2));if(result.complete===false||result.ready===false)process.exitCode=1;if(result.cleanupConfirmed===false)process.exit(1);}catch(error){console.error(error.stack||error.message);process.exitCode=1;}}
