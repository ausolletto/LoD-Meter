import fs from 'node:fs';
import path from 'node:path';

export const MiB = 1024 * 1024;
export function storagePolicy({minFreeMiB=2048,maxSessionMiB=512,maxTempMiB=128}={}) {
  for (const [name,value,min,max] of [['minFreeMiB',minFreeMiB,64,1048576],['maxSessionMiB',maxSessionMiB,64,4096],['maxTempMiB',maxTempMiB,16,1024]]) {
    if (!Number.isSafeInteger(Number(value)) || Number(value)<min || Number(value)>max) throw Error('Invalid storage threshold '+name);
  }
  if (Number(maxTempMiB)+16>=Number(maxSessionMiB)) throw Error('Session budget must exceed temp plus cleanup reserve');
  return {minFreeBytes:Number(minFreeMiB)*MiB,maxSessionBytes:Number(maxSessionMiB)*MiB,maxTempBytes:Number(maxTempMiB)*MiB,reserveBytes:16*MiB};
}

export function resolvedPath(file) {
  let parent=path.resolve(file);const parts=[];
  while(!fs.existsSync(parent)){const next=path.dirname(parent);if(next===parent)throw Error('No existing storage ancestor');parts.unshift(path.basename(parent));parent=next;}
  return path.join(fs.realpathSync(parent),...parts);
}
export function diskSpace(file,io=fs) {
  let parent=path.resolve(file);while(!io.existsSync(parent)){const next=path.dirname(parent);if(next===parent)throw Error('Storage volume unavailable');parent=next;}
  const stat=io.statfsSync(parent,{bigint:true});
  const available=stat.bavail*stat.bsize;
  if(available<0n || available>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Unverifiable available storage');
  return {path:resolvedPath(file),volume:io.statSync(parent).dev,availableBytes:Number(available)};
}
function treeBytes(folder) {
  if(!fs.existsSync(folder))return 0;
  let total=0;
  for(const e of fs.readdirSync(folder,{withFileTypes:true})){
    const p=path.join(folder,e.name);if(e.isSymbolicLink())throw Error('Unexpected link in session storage');
    total+=e.isDirectory()?treeBytes(p):fs.statSync(p).size;
  }
  return total;
}

// Only application-owned writers are hard byte-bounded. Native helper temp
// writes are sampled; this is not an OS quota and cannot constrain other apps.
export class StorageGuard {
  constructor({dataDir,tempDir,sessionId,policy=storagePolicy(),space=diskSpace,tempBytes=treeBytes,io=fs}) {
    this.dataDir=dataDir;this.tempDir=tempDir;this.sessionId=sessionId;this.policy=policy;this.space=space;this.tempBytes=tempBytes;this.fs=io;this.written=0;this.tempUsed=0;this.released=false;
    this.reserveFile=path.join(dataDir,'cleanup-reserve-'+sessionId+'.bin');
    this.io={...io,writeSync:(fd,bytes,offset,length,position)=>{
      this.checkWrite(length);const n=io.writeSync(fd,bytes,offset,length,position);this.written+=n;return n;
    }};
  }
  preflight() {
    const paths=[this.dataDir,this.tempDir];
    // Windows may still write OS-managed metadata on the system volume.
    if(process.platform==='win32'&&process.env.SystemRoot)paths.push(process.env.SystemRoot);
    const rows=paths.map(p=>this.space(p));
    for(const row of rows)if(row.availableBytes<this.policy.minFreeBytes+this.policy.maxSessionBytes)throw Error('Insufficient free space: '+row.path);
    return rows;
  }
  start() {
    if(this.started)return this.snapshot();
    this.preflight();
    if(fs.existsSync(this.tempDir))throw Error('Session temp folder exists; use a fresh session');
    fs.mkdirSync(this.tempDir,{recursive:true});
    const fd=this.fs.openSync(this.reserveFile,'wx');
    this.reserveOwned=true;
    try{const block=Buffer.alloc(Math.min(MiB,this.policy.reserveBytes));let left=this.policy.reserveBytes;
      while(left){const n=this.fs.writeSync(fd,block,0,Math.min(left,block.length));if(!n)throw Error('Cleanup reserve short write');left-=n;}this.fs.fsyncSync(fd);
    }finally{this.fs.closeSync(fd);}
    this.started=true;return this.snapshot();
  }
  checkWrite(bytes) {
    if(!Number.isSafeInteger(bytes)||bytes<0)throw Error('Invalid storage write size');
    if(this.written+bytes+this.tempUsed+this.policy.reserveBytes>this.policy.maxSessionBytes)throw Error('Session disk budget exceeded; evidence retained');
    if(!this.released)for(const p of [this.dataDir,this.tempDir])if(this.space(p).availableBytes<this.policy.minFreeBytes+bytes)throw Error('Storage low-water threshold reached: '+p);
  }
  monitor() {
    this.tempUsed=this.tempBytes(this.tempDir);
    if(this.tempUsed>this.policy.maxTempBytes)throw Error('Native temp budget exceeded; temp evidence retained');
    this.checkWrite(0);
    // A desktop data directory may contain years of historical recordings.
    // Count only this session, plus its small shared status/configuration files.
    const owned=fs.readdirSync(this.dataDir).filter(name=>name.includes(this.sessionId)||/^(?:live-status|capture-config)\.json(?:\.|$)/.test(name));
    let actual=this.tempUsed;
    for(const name of owned){const p=path.join(this.dataDir,name);if(resolvedPath(p)===resolvedPath(this.tempDir))continue;const s=fs.lstatSync(p);if(s.isSymbolicLink())throw Error('Unexpected link in session storage');actual+=s.isDirectory()?treeBytes(p):s.size;}
    if(actual>this.policy.maxSessionBytes)throw Error('Session storage growth exceeded budget');
  }
  releaseReserve() {
    if(this.released)return;this.released=true;
    // Only this session's explicitly disposable reserve is removed. Never data.
    if(this.reserveOwned&&this.fs.existsSync(this.reserveFile))this.fs.unlinkSync(this.reserveFile);
  }
  snapshot(){return {dataDir:this.dataDir,tempDir:this.tempDir,policy:this.policy,managedBytesWritten:this.written,tempBytes:this.tempUsed,reserveReleased:this.released};}
}

export function configureProcessTemp(folder,env=process.env) {
  // Process and descendants only; never user or machine environment settings.
  env.TEMP=folder;env.TMP=folder;env.TMPDIR=folder;
  env.NODE_DISABLE_COMPILE_CACHE='1';delete env.NODE_COMPILE_CACHE;
  if(env.NODE_V8_COVERAGE)env.NODE_V8_COVERAGE=path.join(folder,'coverage');
}
