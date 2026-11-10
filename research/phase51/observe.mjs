import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import vm from 'node:vm';import {fileURLToPath,pathToFileURL} from 'node:url';
import {CaptureLifecycle} from '../../capture-lifecycle.mjs';
import {verifyBuild,verifyTarget,checkFilesUnchanged,inspectWindowsTarget,acquireObserverLease} from '../../target-guard.mjs';
import {buildResearchBundle} from './bundle.mjs';
import {ResearchAdapter} from './adapter.mjs';
import {openJournal,writeAll} from '../../journal.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
export const contract=JSON.parse(fs.readFileSync(new URL('native-contract.json',import.meta.url)));
function resolvedDestination(file){let parent=file;const parts=[];while(!fs.existsSync(parent)){const next=path.dirname(parent);if(next===parent)break;parts.unshift(path.basename(parent));parent=next;}return path.join(fs.realpathSync(parent),...parts);}

export function parseArguments(argv){
 const booleans=new Set(['--prepare','--attach','--acknowledge-research-only','--self-test']),values=new Set(['--game-root','--output','--session','--seconds','--max-events']);const args={};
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
 return {mode:args['--attach']?'attach':'prepare',gameRoot,dataDir,sessionId:args['--session'],durationMs:60000,port:0,parentPid:process.ppid,maxPending:10000,batchSize:500,pumpMs:100,monitorMs:2000,hashes:contract.hashes};
}

export class ResearchLifecycle extends CaptureLifecycle {
 constructor(options,adapters){super(options,adapters);this.research=new ResearchAdapter(options.sessionId,contract.limits);this.researchFailed=false;this.wireBytes=0;
  this.adapters={...adapters,openRaw:(file,opts)=>{
   this.wireFile=path.join(options.dataDir,'research-wire-'+options.sessionId+'.ndjson');this.wire=fs.openSync(this.wireFile,'wx');
   let raw;try{this.writeWire({type:'research-manifest',sessionId:options.sessionId,hashes:contract.hashes});this.manifest.update({research:{wireFile:this.wireFile,limits:contract.limits,productionEnabled:false}});raw=(adapters.openRaw??openJournal)(file,opts);}catch(error){fs.closeSync(this.wire);this.wire=null;throw error;}
   return {...raw,close:()=>{try{if(this.wire!==null){try{fs.fsyncSync(this.wire);}finally{fs.closeSync(this.wire);this.wire=null;}}}finally{raw.close();}}};
  }};
 }
 writeWire(message){const bytes=Buffer.from(JSON.stringify(message)+'\n');if(bytes.length>4*1024*1024||this.wireBytes+bytes.length>128*1024*1024)throw Error('Native wire byte limit');writeAll(fs,this.wire,bytes);fs.fsyncSync(this.wire);this.wireBytes+=bytes.length;}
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
 return {
  cancellable:()=>new frida.Cancellable(),acquireLease:()=>acquireObserverLease(),
  preflight:async()=>{const {observers,...target}=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{parentPid:options.parentPid});return {target,files:verifyBuild(path.dirname(target.path),contract.hashes)};},
  attach:(pid,cancel)=>frida.attach(pid,{},cancel),
  verifyAttached:async(verified,attached)=>{const current=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached,checkInstrumentation:false,parentPid:options.parentPid});const assembly=attached.modules.find(m=>m.name.toLowerCase()==='gameassembly.dll');return {pid:current.pid,startedAt:current.startedAt,files:verifyBuild(path.dirname(assembly.path),contract.hashes),basis:'Phase 4 attached PID/module and on-disk SHA-256; research agent also verifies live signatures/layout/bytes before hooks'};},
  monitor:async(verified,probe)=>{checkFilesUnchanged(verified.files);verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached:await probe.exports.identity(),checkInstrumentation:false,parentPid:options.parentPid});},
  deliver:async(viewer,batch)=>{const response=await fetch(viewer.url+'/api/events',{method:'POST',headers:{Authorization:'Bearer '+viewer.token,'Content-Type':'application/json'},body:JSON.stringify(batch),signal:AbortSignal.timeout(4000)});if(!response.ok)throw Error('Research journal rejected delivery: '+response.status);const receipt=await response.json();if(receipt.accepted!==batch.length||batch.length&&receipt.sessionId!==options.sessionId)throw Error('Research receipt mismatch');},
  log:message=>console.log(message)
 };
}

export async function main(argv=process.argv.slice(2)){
 const options=parseArguments(argv);
 if(options.mode==='help'){console.log('Prepared research host. No attachment. See docs/PHASE51_RESEARCH_TEST.md. Use --prepare for disk-only verification; --attach requires separate explicit approval and acknowledgement.');return {preparedOnly:true,gameAttached:false};}
 const bundle=buildResearchBundle(root,{...contract,sessionId:options.sessionId||'00000000-0000-0000-0000-000000000051'});new vm.Script(bundle.source); // syntax only: never evaluates native code
 if(options.mode==='self-test')return {passed:true,gameAttached:false,productionEnabled:false,compiledResearchBundle:true,hooks:contract.methods.length};
 const files=verifyBuild(options.gameRoot,contract.hashes);
 const plan={sessionId:options.sessionId,output:options.dataDir,seconds:60,maxEvents:150000,maxEvidence:10000,guardRanges:contract.guards.length,buildHashes:contract.hashes,agentSha256:crypto.createHash('sha256').update(bundle.source).digest('hex'),hooks:contract.methods.map(m=>({class:m.className,name:m.name,rva:m.rva,parameters:m.parameters,returns:m.returns,static:m.isStatic})),productionEnabled:false,gameAttached:false};
 if(options.mode==='prepare')return plan;
 if(process.platform!=='win32'||process.arch!=='x64')throw Error('Research attachment requires Windows x64');
 fs.mkdirSync(path.dirname(options.dataDir),{recursive:true});fs.mkdirSync(options.dataDir); // atomically claim a NEW output folder
 // Importing this module or preparing a plan can never import/attach Frida.
 const {default:frida}=await import('frida');
 const lifecycle=new ResearchLifecycle({...options,agentFiles:bundle.agentFiles,agentSource:bundle.source},windowsAdapters(frida,options));
 const stop=()=>lifecycle.requestStop(),fail=error=>lifecycle.requestStop('fatal','Research host error: '+(error?.stack??error));
 process.on('SIGINT',stop);process.on('SIGTERM',stop);process.on('uncaughtException',fail);process.on('unhandledRejection',fail);
 try{return await lifecycle.run();}finally{process.off('SIGINT',stop);process.off('SIGTERM',stop);process.off('uncaughtException',fail);process.off('unhandledRejection',fail);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const result=await main();console.log(JSON.stringify(result,null,2));if(result.complete===false)process.exitCode=1;if(result.cleanupConfirmed===false)process.exit(1);}catch(error){console.error(error.stack||error.message);process.exitCode=1;}}
