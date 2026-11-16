// Isolated research host. Import, --prepare and --self-test cannot load Frida.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {CaptureLifecycle} from '../../capture-lifecycle.mjs';
import {verifyBuild,verifyTarget,checkFilesUnchanged,inspectWindowsTarget,acquireObserverLease,assertPriorCleanup,captureHistoryRoot} from '../../target-guard.mjs';
import {openJournal,writeAll} from '../../journal.mjs';
import {StorageGuard,storagePolicy,configureProcessTemp,resolvedPath} from '../../storage-guard.mjs';
import {deliverEvents} from '../../server.mjs';
import {buildCoreBundle} from './bundle.mjs';

export const LIMITS=Object.freeze({seconds:60,maxEvents:150000,maxPending:10000,maxNativeBatch:2000,deliveryBatch:500,maxWireBytes:128*1024*1024,maxMessageBytes:4*1024*1024});
const metadata='Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat';
const contractFile=fileURLToPath(new URL('./native-contract.json',import.meta.url));
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const contains=(parent,child,p=path)=>{const r=p.relative(parent,child);return !r||!r.startsWith('..')&&!p.isAbsolute(r);};

export function validateContract(contract){
 if(contract?.schemaVersion!==1||contract.productionEnabled!==false||typeof contract.buildId!=='string'||!contract.buildId)throw Error('Missing or unsupported research-only current-build native contract');
 if(!contract.hashes||Object.keys(contract.hashes).length!==2||!['GameAssembly.dll',metadata].every(k=>/^[a-f0-9]{64}$/i.test(contract.hashes[k]??'')))throw Error('Contract requires exact GameAssembly and metadata SHA-256');
 if(!Array.isArray(contract.methods)||!contract.methods.length||contract.methods.length>16)throw Error('Invalid core method contract');
 const keys=new Set(),ranges=[];
 for(const m of contract.methods){
  if(!m||typeof m.key!=='string'||!m.key||keys.has(m.key)||!m.className||!m.name||!Array.isArray(m.parameters)||m.parameters.some(p=>typeof p!=='string'||!p)||!m.returns||typeof m.static!=='boolean'||!/^0x[0-9a-f]+$/i.test(m.rva)||!Number.isSafeInteger(Number(m.rva))||!Array.isArray(m.bytes)||m.bytes.length<8||m.bytes.length>64||m.bytes.some(b=>!Number.isInteger(b)||b<0||b>255))throw Error('Malformed or duplicate native method contract');
  keys.add(m.key);ranges.push({start:Number(m.rva),end:Number(m.rva)+m.bytes.length});
 }
 ranges.sort((a,b)=>a.start-b.start);if(ranges.some((r,i)=>i&&r.start<ranges[i-1].end))throw Error('Overlapping native guard ranges');
 if(!Array.isArray(contract.fields)||!contract.fields.length||contract.fields.length>64)throw Error('Missing native field layout contract');
 const fields=new Set();for(const f of contract.fields){const key=f.className+'.'+f.name;if(!f.className||!f.name||!f.type||!Number.isInteger(f.offset)||f.offset<0||f.offset>65535||fields.has(key))throw Error('Invalid or duplicate native field layout');fields.add(key);}
 return contract;
}
export function nativeRanges(contract){validateContract(contract);return contract.methods.map(m=>({rva:m.rva,length:m.bytes.length}));}
export function compareNativeBytes(rows,contract,phase){
 const ranges=nativeRanges(contract);if(!Array.isArray(rows)||rows.length!==ranges.length)throw Error('Incomplete independent native byte response');
 const mismatches=[];for(let i=0;i<ranges.length;i++){const expected=contract.methods[i],actual=rows[i];if(actual?.rva!==expected.rva||!Array.isArray(actual.observed)||actual.observed.length!==expected.bytes.length||actual.observed.some(b=>!Number.isInteger(b)||b<0||b>255))throw Error('Invalid independent native byte range');if(expected.bytes.some((b,n)=>b!==actual.observed[n]))mismatches.push({method:expected.key,rva:expected.rva,expected:expected.bytes,observed:actual.observed});}
 return {phase,ok:mismatches.length===0,rangesChecked:ranges.length,mismatches,observed:rows};
}

export function parseArguments(argv,{paths=path,resolve=resolvedPath,exists=fs.existsSync}={}){
 const flags=new Set(['--prepare','--attach','--approved','--check-process','--self-test']);
 const values=new Set(['--game-root','--output','--temp-dir','--session','--seconds','--max-events','--min-free-mib','--max-session-mib','--max-temp-mib']);const args={};
 for(let i=0;i<argv.length;i++){const key=argv[i];if(key in args)throw Error('Duplicate argument '+key);if(flags.has(key))args[key]=true;else if(values.has(key)){if(!argv[i+1]||argv[i+1].startsWith('--'))throw Error('Missing argument '+key);args[key]=argv[++i];}else throw Error('Unknown argument '+key);}
 if(!argv.length)return {mode:'help'};
 if(args['--self-test']){if(argv.length!==1)throw Error('Self-test cannot attach or prepare output');return {mode:'self-test'};}
 if(!!args['--prepare']===!!args['--attach'])throw Error('Choose exactly one of --prepare or --attach');
 if(args['--attach']&&!args['--approved'])throw Error('Attachment requires separate user approval and explicit --attach --approved');
 if(args['--prepare']&&args['--approved'])throw Error('--approved is only valid with --attach');
 if(!args['--game-root']||!args['--output']||!args['--temp-dir']||!uuid.test(args['--session']??''))throw Error('Explicit game root, fresh output/temp paths and session UUID required');
 if(Number(args['--seconds']??60)!==60||Number(args['--max-events']??150000)!==150000)throw Error('Reviewed limits are exactly 60 seconds and 150000 events');
 const gameRoot=paths.resolve(args['--game-root']),dataDir=paths.resolve(args['--output']),tempDir=paths.resolve(args['--temp-dir']);
 for(const [label,file] of [['output',dataDir],['temporary',tempDir]]){
  if(!/^g:[\\/]/i.test(file)||!/^g:[\\/]/i.test(resolve(file)))throw Error('All '+label+' storage must resolve to G:');
  if(contains(resolve(gameRoot),resolve(file),paths))throw Error('Research '+label+' storage cannot be inside the game install');
  if(exists(file))throw Error('Research '+label+' folder exists; preserve it and choose a fresh path');
  if(!paths.basename(file).toLowerCase().includes(args['--session'].toLowerCase()))throw Error('Dedicated '+label+' folder must include the fresh session UUID');
 }
 if(contains(resolve(dataDir),resolve(tempDir),paths)||contains(resolve(tempDir),resolve(dataDir),paths))throw Error('Use separate output and temporary folders');
 return {mode:args['--attach']?'attach':'prepare',checkProcess:!!args['--check-process'],gameRoot,dataDir,tempDir,sessionId:args['--session'],durationMs:60000,maxEvents:LIMITS.maxEvents,maxPending:LIMITS.maxPending,batchSize:LIMITS.deliveryBatch,maxNativeBatch:LIMITS.maxNativeBatch,pumpMs:100,monitorMs:2000,port:0,parentPid:process.ppid,policy:storagePolicy({minFreeMiB:args['--min-free-mib'],maxSessionMiB:args['--max-session-mib'],maxTempMiB:args['--max-temp-mib']})};
}

export class CoreDpsLifecycle extends CaptureLifecycle {
 constructor(options,adapters){
  super(options,adapters);this.contract=validateContract(options.contract);this.wireBytes=0;this.receivedEvents=0;this.damageTotal=0;
  this.adapters={...adapters,
   openRaw:(file,opts)=>{
    this.wireIO=opts.io??fs;this.wireFile=path.join(options.dataDir,'native-wire-'+options.sessionId+'.ndjson');this.wire=this.wireIO.openSync(this.wireFile,'wx');
    let raw;try{this.writeWire({type:'core-dps-manifest',sessionId:options.sessionId,buildId:this.contract.buildId,hashes:this.contract.hashes,limits:LIMITS,productionEnabled:false});this.manifest.update({research:{kind:'core-dps',wireFile:this.wireFile,limits:LIMITS,productionEnabled:false}});raw=(adapters.openRaw??openJournal)(file,opts);}catch(error){this.wireIO.closeSync(this.wire);this.wire=null;throw error;}
    return {...raw,close:()=>{try{if(this.wire!==null){try{this.wireIO.fsyncSync(this.wire);}finally{this.wireIO.closeSync(this.wire);this.wire=null;}}}finally{raw.close();}}};
   },
   verifyAttached:async(...args)=>{
    const identity=await adapters.verifyAttached(...args);const proof=await this.readNative('before-observation-script-load',this.probe);
    this.manifest.update({nativeBefore:proof});if(!proof.ok)throw Error('Native byte mismatch before observation; exact evidence retained');return {...identity,nativeBefore:proof};
   },
   verifyRestored:async(verified,probe)=>{await adapters.verifyAfterUnload?.(verified,probe);return this.readNative('after-observation-script-unload',probe);}
  };
 }
 writeWire(message){
  if(this.wireFailure)throw Error(this.wireFailure);const bytes=Buffer.from(JSON.stringify(message)+'\n');
  try{if(bytes.length>LIMITS.maxMessageBytes||this.wireBytes+bytes.length>LIMITS.maxWireBytes)throw Error('Native wire byte limit exceeded');writeAll(this.wireIO,this.wire,bytes);this.wireIO.fsyncSync(this.wire);this.wireBytes+=bytes.length;}catch(error){this.wireFailure='Native wire incomplete: '+error.message;throw error;}
 }
 async readNative(phase,probe){const rows=await probe.exports.readCode(nativeRanges(this.contract));this.writeWire({type:'native-byte-response',phase,observed:rows});const proof=compareNativeBytes(rows,this.contract,phase);this.writeWire({type:'native-byte-verification',...proof});return proof;}
 message(message){
  try{
   this.writeWire(message);
   if(message.type==='send'&&message.payload?.type==='core-dps-fatal'){this.requestStop('fatal','Core DPS agent: '+message.payload.error);return;}
   if(message.type==='send'&&message.payload?.type==='events'){
    if(['fatal','incomplete'].includes(this.outcome?.status))return;
    const events=message.payload.events;if(!Array.isArray(events)||events.length>LIMITS.maxNativeBatch)throw Error('Native event batch exceeds 2000-event contract');
    if(this.receivedEvents+events.length>LIMITS.maxEvents)throw Error('Native event limit exceeded; observation incomplete');
    if(events.some(e=>!e||!['capability','damage','death','loss'].includes(e.kind)))throw Error('Unsupported event in core-only research stream');
    if(events.some(e=>e.kind==='capability'&&e.available===true&&!['capture','damage','kills','kill_credit'].includes(e.metric)))throw Error('Unsupported coverage claim in core-only research stream');
    if(events.some(e=>e.kind==='damage'&&e.crit!==undefined&&e.crit!==null))throw Error('Critical flag provenance is unavailable in this core contract');
    // Preserve the existing Number-based engine contract, but never durably
    // accept an event that would overflow its cumulative damage. Duplicate
    // deliveries do not consume the damage budget again; sourceIds is the
    // lifecycle's session-scoped identity map, populated by super.message.
    let nextDamage=this.damageTotal;const batchIds=new Set();
    for(const event of events){
     if(event.kind==='damage'&&(typeof event.amount!=='number'||!Number.isFinite(event.amount)||event.amount<0))throw Error('Invalid finite core damage amount');
     if(this.sourceIds.has(event.id)||batchIds.has(event.id))continue;
     batchIds.add(event.id);
     if(event.kind==='damage'){nextDamage+=event.amount;if(!Number.isFinite(nextDamage))throw Error('Cumulative core damage exceeds finite Number accounting');}
    }
    this.damageTotal=nextDamage;
    this.receivedEvents+=events.length;
   }
   super.message(message);
  }catch(error){this.requestStop('fatal','Core DPS evidence rejected: '+error.message);}
 }
}

export function windowsAdapters(frida,options){
 const verifyCurrent=async(verified,probe)=>{checkFilesUnchanged(verified.files);return verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached:await probe.exports.identity(),checkInstrumentation:false,parentPid:options.parentPid});};
 return {
  cancellable:()=>frida.current?new frida.current.Cancellable():undefined,
  acquireLease:()=>acquireObserverLease(),
  preflight:async()=>{const target=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{parentPid:options.parentPid});assertPriorCleanup(target,captureHistoryRoot(options.dataDir));return {target,files:verifyBuild(path.dirname(target.path),options.contract.hashes)};},
  attach:(pid,cancel)=>frida.current.attach(pid,{},cancel),
  verifyAttached:async(verified,attached)=>{const current=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached,checkInstrumentation:false,parentPid:options.parentPid});const assembly=attached.modules.find(m=>m.name.toLowerCase()==='gameassembly.dll');return {pid:current.pid,startedAt:current.startedAt,files:verifyBuild(path.dirname(assembly.path),options.contract.hashes)};},
  monitor:verifyCurrent,verifyAfterUnload:verifyCurrent,deliver:deliverEvents,log:message=>console.log(message)
 };
}

export async function main(argv=process.argv.slice(2),settings={}){
 const options=parseArguments(argv,settings.pathAdapters);if(options.mode==='help')return {gameAttached:false,productionEnabled:false,message:'Use --prepare for read-only preparation. Attachment requires a separately approved --attach --approved command.'};
 const contract=validateContract(settings.contract??JSON.parse(fs.readFileSync(contractFile,'utf8')));
 const bundle=(settings.buildBundle??buildCoreBundle)({...contract,sessionId:options.sessionId??'00000000-0000-0000-0000-000000000001'});new vm.Script(bundle.source);
 if(options.mode==='self-test')return {passed:true,gameAttached:false,productionEnabled:false,compiledResearchBundle:true,buildId:contract.buildId,hooks:contract.methods.filter(m=>m.observe!==false).length,guardedMethods:contract.methods.length,limits:LIMITS};
 const files=(settings.verifyBuild??verifyBuild)(options.gameRoot,contract.hashes),storage=new (settings.Storage??StorageGuard)(options);
 const plan={sessionId:options.sessionId,output:options.dataDir,temp:options.tempDir,seconds:60,limits:LIMITS,buildId:contract.buildId,buildHashes:contract.hashes,verifiedFiles:files,storagePolicy:options.policy,storageVolumes:storage.preflight(),agentSha256:crypto.createHash('sha256').update(bundle.source).digest('hex'),hooks:contract.methods.filter(m=>m.observe!==false),verifiedMethods:contract.methods,fields:contract.fields,productionEnabled:false,gameAttached:false,ready:null,processChecked:false};
 if(options.mode==='prepare'){
  if(options.checkProcess){plan.ready=true;plan.processChecked=true;plan.preflightErrors=[];try{const target=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{parentPid:options.parentPid});plan.target={pid:target.pid,startedAt:target.startedAt,path:target.path,modules:target.modules};plan.cleanupHistory=assertPriorCleanup(target,captureHistoryRoot(options.dataDir));}catch(error){plan.ready=false;plan.preflightErrors.push(error.message);}
   for(const port of [39617,0])try{const lease=await acquireObserverLease({port});await lease.release();}catch(error){plan.ready=false;plan.preflightErrors.push('Port '+port+': '+error.message);}
  }return plan;
 }
 if(process.platform!=='win32'||process.arch!=='x64')throw Error('Research attachment requires Windows x64');
 fs.mkdirSync(path.dirname(options.dataDir),{recursive:true});fs.mkdirSync(options.dataDir);configureProcessTemp(options.tempDir);
 const frida={current:null},adapters=windowsAdapters(frida,{...options,contract});
 // This is the only native import and is reachable only through --attach --approved.
 adapters.initialize=async()=>{frida.current=(await import('frida')).default;};
 const lifecycle=new CoreDpsLifecycle({...options,contract,hashes:contract.hashes,storage,agentFiles:[...bundle.agentFiles,contractFile],agentSource:bundle.source},adapters);
 const stop=()=>lifecycle.requestStop(),fail=error=>lifecycle.requestStop('fatal','Core DPS host error: '+(error?.stack??error));
 process.on('SIGINT',stop);process.on('SIGTERM',stop);process.on('uncaughtException',fail);process.on('unhandledRejection',fail);
 try{return await lifecycle.run();}finally{process.off('SIGINT',stop);process.off('SIGTERM',stop);process.off('uncaughtException',fail);process.off('unhandledRejection',fail);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{const result=await main();console.log(JSON.stringify(result,null,2));if(result.complete===false||result.ready===false)process.exitCode=1;if(result.cleanupConfirmed===false)process.exit(1);}catch(error){console.error(error.stack||error.message);process.exitCode=1;}}
