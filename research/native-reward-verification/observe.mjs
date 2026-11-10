// This file has NOT been run with --attach. Explicit user approval is required.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url));
const attach=process.argv.includes('--attach');
if(!attach){console.log('Prepared diagnostic only. No attach. Read docs/NATIVE_REWARD_VERIFICATION_20261110.md and obtain explicit user approval.');process.exit(0);}
const pid=Number(process.argv.find(x=>x.startsWith('--pid='))?.slice(6));
if(!Number.isInteger(pid)||pid<=0)throw Error('Select and confirm the current game PID explicitly');
const game=process.argv.find(x=>x.startsWith('--game='))?.slice(7)||'E:/SteamLibrary/steamapps/common/Legend of Defenders';
const result=spawnSync(process.execPath,[path.join(dir,'verify-offline.mjs'),game],{stdio:'inherit'});
if(result.status!==0)throw Error('Offline preflight failed');
const verification=JSON.parse(fs.readFileSync(path.join(dir,'offline-verification.json')));
const native=JSON.parse(fs.readFileSync(path.join(dir,'native-offline.json')));
const targets=[0x729710,0x57c100,0x7c9e00,0x629720,0x68d1d0,0x68d500].map(rva=>{
 const m=native.methods.find(m=>Number(m.rva)===rva),extra=verification.extraSymbols.find(m=>Number(m.rva)===rva);
 return {rva,prefix:m?m.instructions.flatMap(i=>i.bytes).slice(0,16):extra.prefix};
});
const sessionId=crypto.randomUUID(),output=path.join(dir,'diagnostic-'+sessionId+'.ndjson');
const agent=fs.readFileSync(path.join(dir,'diagnostic-agent.js'),'utf8');
// Refuse to share a target with an active meter recording. The user ends their
// current recording normally; this runner never sends a stop request to the meter.
const listing=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop'; Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -match 'capture\\.mjs' } | Select-Object ProcessId | ConvertTo-Json -Compress"],{encoding:'utf8',windowsHide:true});
if(listing.status!==0||listing.error)throw Error('Cannot establish capture inactivity');
if(listing.stdout.trim())throw Error('Existing capture is active; finish it using the meter before a diagnostic test');
const {default:frida}=await import('frida');
const device=await frida.getLocalDevice();
const processInfo=(await device.enumerateProcesses()).find(p=>p.pid===pid);
if(!processInfo||!/^Legend of Defenders(?:\.exe)?$/i.test(processInfo.name))throw Error('PID is not the expected game process');
const fd=fs.openSync(output,'wx');let session,script,timer;
const start=process.hrtime.bigint();
const write=row=>fs.writeSync(fd,JSON.stringify({receivedNs:(process.hrtime.bigint()-start).toString(),...row})+'\n');
try {
 write({diagnostic:'manifest',sessionId,pid,buildHashes:verification.buildHashes,agentSha256:crypto.createHash('sha256').update(agent).digest('hex'),targets,productionRewardEvents:false});
 session=await device.attach(pid);
 script=await session.createScript(agent+'\nconst observer=installRewardDiagnostic('+JSON.stringify({sessionId,targets})+');\nrpc.exports.stop=()=>observer.stop("host-stop");');
 let finish;const done=new Promise(resolve=>{finish=resolve;});
 script.message.connect(message=>{write({message});if(message.type==='error'||message.payload?.diagnostic==='stopped')finish();});
 session.detached.connect(finish);process.once('SIGINT',finish);process.once('SIGTERM',finish);
 timer=setTimeout(finish,65000);await script.load();console.log('Diagnostic output: '+output);await done;
} finally {
 if(timer)clearTimeout(timer);
 if(script){await script.exports.stop().catch(()=>{});await script.unload().catch(()=>{});}
 if(session)await session.detach().catch(()=>{});
 write({diagnostic:'host-closed'});fs.closeSync(fd);
}
