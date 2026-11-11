import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import net from 'node:net';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const execute=promisify(execFile);
const samePath=(a,b)=>path.resolve(a).toLowerCase()===path.resolve(b).toLowerCase();

export function verifyBuild(gameRoot,hashes){
  const files={};
  for(const [relative,expected] of Object.entries(hashes)){
    const file=fs.realpathSync(path.join(gameRoot,relative));
    const actual=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if(actual!==expected)throw Error('Game build changed: observation disabled. '+relative);
    const stat=fs.statSync(file);files[relative]={path:file,sha256:actual,size:stat.size,mtimeMs:stat.mtimeMs};
  }
  if(!files['GameAssembly.dll']||!Object.keys(files).some(k=>k.endsWith('global-metadata.dat')))throw Error('Both game and metadata hashes are required');
  return files;
}
export function checkFilesUnchanged(files){
  for(const file of Object.values(files)){const stat=fs.statSync(file.path);if(stat.size!==file.size||stat.mtimeMs!==file.mtimeMs)throw Error('Verified game file changed during capture');}
}

// No game attachment: CIM process identity + OS module inventory. Missing
// permissions or ambiguous processes are errors, not permission to guess.
export async function inspectWindowsTarget(parentPid=null){
  if(process.platform!=='win32')throw Error('Live capture requires Windows x64');
  const command=String.raw`$ErrorActionPreference='Stop'
$rows=@(Get-CimInstance Win32_Process)
$games=@($rows | Where-Object { $_.Name -eq 'Legend of Defenders.exe' })
if($games.Count -ne 1){throw 'Expected exactly one Legend of Defenders process'}
$game=$games[0]
if(-not $game.ExecutablePath -or -not $game.CreationDate){throw 'Game process identity is inaccessible'}
$mods=@((Get-Process -Id $game.ProcessId -ErrorAction Stop).Modules | ForEach-Object { @{name=$_.ModuleName;path=$_.FileName;base=('0x{0:x}' -f $_.BaseAddress.ToInt64());size=$_.ModuleMemorySize} })
$observers=@($rows | Where-Object { $_.ProcessId -ne [int]$env:LOD_GUARD_OWNER_PID -and ($_.Name -match '^(node|python|pythonw|frida.*)\.exe$') } | ForEach-Object { @{pid=[int]$_.ProcessId;parentPid=[int]$_.ParentProcessId;name=$_.Name;command=$_.CommandLine} })
$owner=$null
if($env:LOD_GUARD_PARENT_PID){
 $parent=$rows | Where-Object { $_.ProcessId -eq [int]$env:LOD_GUARD_PARENT_PID } | Select-Object -First 1
 $collector=$rows | Where-Object { $_.ProcessId -eq [int]$env:LOD_GUARD_OWNER_PID } | Select-Object -First 1
 if($parent -and $collector -and $parent.CreationDate -and $collector.CreationDate){$owner=@{pid=[int]$parent.ProcessId;startedAt=$parent.CreationDate.ToUniversalTime().ToString('o');validParent=($collector.ParentProcessId -eq $parent.ProcessId -and $parent.CreationDate -le $collector.CreationDate)}}
}
@{pid=[int]$game.ProcessId;path=$game.ExecutablePath;startedAt=$game.CreationDate.ToUniversalTime().ToString('o');modules=$mods;observers=$observers;owner=$owner} | ConvertTo-Json -Depth 5 -Compress`;
  const {stdout}=await execute('powershell.exe',['-NoProfile','-NonInteractive','-Command',command],{windowsHide:true,timeout:8000,maxBuffer:4*1024*1024,env:{...process.env,LOD_GUARD_OWNER_PID:String(process.pid),LOD_GUARD_PARENT_PID:parentPid?String(parentPid):''}});
  return JSON.parse(stdout.replace(/^\uFEFF/,''));
}

export function verifyTarget(target,gameRoot,{prior=null,attached=null,checkObservers=true,checkInstrumentation=true,parentPid=null}={}){
  if(!Number.isSafeInteger(target?.pid)||target.pid<=0||!target.startedAt||!target.path)throw Error('Unverifiable game process');
  if(parentPid&&(!target.owner?.validParent||target.owner.pid!==parentPid||!target.owner.startedAt))throw Error('Owning desktop exited or cannot be verified');
  if(prior?.owner&&(target.owner?.pid!==prior.owner.pid||target.owner?.startedAt!==prior.owner.startedAt||!target.owner?.validParent))throw Error('Owning desktop exited or restarted');
  if(!samePath(target.path,path.join(gameRoot,'Legend of Defenders.exe')))throw Error('Game process path does not match selected installation');
  const module=target.modules?.find(m=>m.name.toLowerCase()==='gameassembly.dll');
  if(!module||!samePath(module.path,path.join(gameRoot,'GameAssembly.dll'))||!module.base||!(module.size>0))throw Error('Loaded GameAssembly module mismatch');
  if(prior&&(prior.pid!==target.pid||prior.startedAt!==target.startedAt||!samePath(prior.path,target.path)))throw Error('Game process exited or restarted');
  if(prior){const old=prior.modules.find(m=>m.name.toLowerCase()==='gameassembly.dll');if(old.base!==module.base||old.size!==module.size||!samePath(old.path,module.path))throw Error('Game module changed');}
  if(attached){
    if(attached.pid!==target.pid||attached.arch!=='x64'||attached.platform!=='windows'||!samePath(attached.path,target.path))throw Error('Attached process identity mismatch');
    const actual=attached.modules?.find(m=>m.name.toLowerCase()==='gameassembly.dll');
    if(!actual||!samePath(actual.path,module.path)||actual.base!==module.base||actual.size!==module.size)throw Error('Attached module identity mismatch');
  }
  if(checkObservers){
    if(!Array.isArray(target.observers))throw Error('Observer inventory unavailable');
    for(const observer of target.observers){
      // Frida may create its own injection helper. Only a directly owned,
      // specifically named helper is exempt; foreign helpers still block.
      if(observer.parentPid===process.pid&&/^frida-helper(?:-(?:32|64))?\.exe$/i.test(observer.name??''))continue;
      if(!observer.command)throw Error('Cannot inspect a potential observer process');
      if(/\bfrida(?:-trace|-cli)?(?:\.exe)?\b|(?:capture|observe|observer|diagnostic)[^\r\n]*\.(?:mjs|js|py)(?:["\s]|$)/i.test(observer.command))throw Error('Conflicting observer process '+observer.pid+'; stop it manually before capture');
    }
    if(target.modules.some(m=>/MonoDataCollector/i.test(m.name))||checkInstrumentation&&target.modules.some(m=>/frida.*(?:agent|gadget)/i.test(m.name)))throw Error('Existing instrumentation module detected; restart the game without external observers before capture');
  }
  return target;
}

// Cooperative machine-wide lease. Old/noncooperating tools are additionally
// checked above; no software can guarantee detection of every external injector.
export async function acquireObserverLease({port=39617}={}){
  const server=net.createServer(socket=>socket.destroy());
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen({host:'127.0.0.1',port,exclusive:true},resolve);});
  let released=false;
  return {release:()=>{if(released)return Promise.resolve();released=true;return new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}};
}

// Verification-only bootstrap. No Interceptor, native calls, memory writes or
// game logic. Loaded-module file hashes are checked by the host before it loads
// the preserved observational agent.
export const identityAgent=`rpc.exports={identity(){return {pid:Process.id,arch:Process.arch,platform:Process.platform,path:Process.mainModule.path,modules:Process.enumerateModules().map(m=>({name:m.name,path:m.path,base:m.base.toString(),size:m.size}))};},readCode(ranges){if(!Array.isArray(ranges)||ranges.length>4096)throw Error('Invalid code ranges');const game=Process.getModuleByName('GameAssembly.dll');return ranges.map(r=>{const offset=Number(r.rva);if(!/^0x[0-9a-f]+$/i.test(r.rva)||!Number.isSafeInteger(offset)||!Number.isInteger(r.length)||r.length<1||r.length>64||offset+r.length>game.size)throw Error('Invalid code range');return {rva:r.rva,observed:Array.from(new Uint8Array(game.base.add(offset).readByteArray(r.length)))};});}};`;

// Durable manifests survive collector exit; a released TCP lease is not proof
// of native cleanup. Use the same history root for all cooperating collectors.
export function captureHistoryRoot(dataDir){
  if(process.env.LOD_CAPTURE_HISTORY_ROOT)return path.resolve(process.env.LOD_CAPTURE_HISTORY_ROOT);
  let p=path.resolve(dataDir);for(;;){if(path.basename(p).toLowerCase()==='recordings')return p;const parent=path.dirname(p);if(parent===p)break;p=parent;}
  return path.resolve(dataDir);
}
export function assertPriorCleanup(target,root){
  let count=0;const pending=[{dir:root,depth:0}];
  while(pending.length){const {dir,depth}=pending.pop();if(!fs.existsSync(dir))continue;
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
      if(++count>20000)throw Error('Capture history inventory limit; cannot verify prior cleanup');
      const file=path.join(dir,entry.name);
      if(entry.isDirectory()&&depth<3)pending.push({dir:file,depth:depth+1});
      if(!entry.isFile()||!/^capture-.*\.ndjson\.session\.json$/.test(entry.name))continue;
      if(fs.statSync(file).size>1024*1024)throw Error('Capture manifest exceeds safety limit: '+file);
      let m;try{m=JSON.parse(fs.readFileSync(file,'utf8'));}catch{throw Error('Cannot verify prior capture manifest: '+file);}
      if(m.cleanupConfirmed===true||!m.target)continue;
      if(!m.target.path||samePath(m.target.path,target.path)){
        if(!m.target.startedAt||!target.startedAt||m.target.startedAt===target.startedAt)throw Error('Prior capture cleanup unconfirmed; restart the game before any attachment. Session '+m.sessionId+'; '+file);
      }
    }
  }
  return {historyRoot:path.resolve(root),priorCleanupClear:true};
}
