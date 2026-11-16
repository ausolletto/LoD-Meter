import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {captureOptions} from './runtime-config.mjs';
import {checkCaptureReadiness} from './capture-preflight.mjs';
import {CaptureLifecycle} from './capture-lifecycle.mjs';
import {StorageGuard,storagePolicy,configureProcessTemp} from './storage-guard.mjs';
import {deliverEvents} from './server.mjs';
import {verifyBuild,verifyTarget,checkFilesUnchanged,inspectWindowsTarget,acquireObserverLease,assertPriorCleanup,captureHistoryRoot} from './target-guard.mjs';

export async function main(){
  const root=path.dirname(fileURLToPath(import.meta.url)),options=captureOptions(root);
  const catalog=JSON.parse(fs.readFileSync(path.join(root,'runtime-catalog.json'),'utf8'));
  const agentFiles=['defense-agent.js','attribution-hooks.js','recovery-hooks.js','live-agent.js'].map(name=>path.join(root,name));
  // Native binding is never imported by offline tests, replay or recovery.
  const tempDir=path.resolve(process.env.LOD_TEMP_DIR||path.join(options.dataDir,'temp-'+options.sessionId));
  const policy=storagePolicy({minFreeMiB:process.env.LOD_MIN_FREE_MIB,maxSessionMiB:process.env.LOD_MAX_SESSION_MIB,maxTempMiB:process.env.LOD_MAX_TEMP_MIB});
  // Fail before importing the native binding or creating capture files. The
  // lifecycle still repeats target/build checks and reserves its own leases.
  const readiness=await checkCaptureReadiness({...options,root,tempDir,policy,systemRoot:process.platform==='win32'?process.env.SystemRoot:null});
  if(!readiness.canStart)throw Error('Capture preflight blocked: '+readiness.checks.filter(c=>c.status==='fail').map(c=>c.message).join(' | '));
  const storage=new StorageGuard({...options,tempDir,policy});storage.preflight();configureProcessTemp(tempDir);
  let frida;
  const lifecycle=new CaptureLifecycle({...options,storage,hashes:catalog.hashes,agentFiles,agentSource:agentFiles.map(file=>fs.readFileSync(file,'utf8')).join('\n')},{
    initialize:async()=>{frida=(await import('frida')).default;},
    cancellable:()=>frida?new frida.Cancellable():undefined,
    acquireLease:()=>acquireObserverLease(),
    preflight:async()=>{
      const {observers,...target}=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{parentPid:options.parentPid});
      assertPriorCleanup(target,captureHistoryRoot(options.dataDir));
      return {target,files:verifyBuild(path.dirname(target.path),catalog.hashes)};
    },
    attach:(pid,cancel)=>frida.attach(pid,{},cancel),
    verifyAttached:async(verified,attached)=>{
      const current=verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached,checkInstrumentation:false,parentPid:options.parentPid});
      // Hash the paths actually reported by the attached module, not just a
      // selected folder. Metadata is bound to this verified executable root.
      const assembly=attached.modules.find(m=>m.name.toLowerCase()==='gameassembly.dll');
      const files=verifyBuild(path.dirname(assembly.path),catalog.hashes);
      return {pid:current.pid,startedAt:current.startedAt,files,basis:'attached PID/module paths + matching on-disk SHA-256; not a memory-image hash'};
    },
    monitor:async(verified,probe)=>{
      checkFilesUnchanged(verified.files);
      const attached=await probe.exports.identity();
      verifyTarget(await inspectWindowsTarget(options.parentPid),options.gameRoot,{prior:verified.target,attached,checkInstrumentation:false,parentPid:options.parentPid});
    },
    deliver:deliverEvents,
    log:message=>console.log(message)
  });
  const stop=()=>lifecycle.requestStop(),fail=error=>lifecycle.requestStop('fatal','Collector error: '+(error?.stack??error));
  process.on('SIGINT',stop);process.on('SIGTERM',stop);process.on('uncaughtException',fail);process.on('unhandledRejection',fail);
  try{return await lifecycle.run();}
  finally{process.off('SIGINT',stop);process.off('SIGTERM',stop);process.off('uncaughtException',fail);process.off('unhandledRejection',fail);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const result=await main();process.exitCode=result.complete?0:1;
    process.stdout.write(JSON.stringify(result)+'\n',()=>{if(!result.cleanupConfirmed)process.exit(1);});
  }catch(error){console.error('Capture failed: '+error.message);process.exitCode=1;}
}
