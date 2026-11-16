import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {checkCaptureReadiness,inspectCaptureBuild} from '../capture-preflight.mjs';

const sessionId='11111111-1111-4111-8111-111111111111';
const options={root:'.',gameRoot:'test-game',dataDir:'test-data',tempDir:'test-temp',systemRoot:'test-system',sessionId,port:39999};
function adapters(patch={}){
  return {catalog:{},inspectBuild:()=>({matches:true,installedBuild:{steamBuildId:'synthetic'},supportedBuild:{steamBuildId:'synthetic'}}),
    inspectTarget:async()=>({pid:123,startedAt:'synthetic',path:'test-game'}),verifyTarget:x=>x,assertPriorCleanup:()=>({priorCleanupClear:true}),
    diskSpace:p=>({path:p,volume:1,availableBytes:10*1024**3}),resolvedPath:p=>p,exists:()=>false,acquireLease:async()=>({release:async()=>{}}),...patch};
}
const failed=(r,id)=>r.checks.find(c=>c.id===id)?.status==='fail';

test('readiness is a no-attach snapshot; successful port probes are released',async()=>{
  const ports=[],released=[];
  const r=await checkCaptureReadiness(options,adapters({acquireLease:async({port})=>{ports.push(port);return {release:async()=>released.push(port)};}}));
  assert.equal(r.canStart,true);assert.equal(r.gameAttached,false);assert.deepEqual(ports,[39617,39999]);assert.deepEqual(released,ports);
  assert.equal(r.storage.paths.length,3);assert.match(r.limitations.join(' '),/does not attach/);
});
test('updated knowledgebase is not permission to accept a different native build',async()=>{
  const r=await checkCaptureReadiness(options,adapters({inspectBuild:()=>({matches:false,installedBuild:{steamBuildId:'26682698'},supportedBuild:{steamBuildId:'26540892'},files:[{file:'GameAssembly.dll',matches:false}]})}));
  assert.equal(r.canStart,false);assert.equal(failed(r,'build'),true);assert.equal(failed(r,'fingerprints'),true);assert.match(r.checks.find(c=>c.id==='build').message,/Native methods and fields must be revalidated/);
});
test('missing files and invalid shipped catalogs fail closed',async()=>{
  for(const error of ['Missing GameAssembly.dll','Invalid metadata hash']){
    const r=await checkCaptureReadiness(options,adapters({inspectBuild:()=>{throw Error(error);}}));
    assert.equal(r.canStart,false);assert.equal(failed(r,'build'),true);
  }
  assert.throws(()=>inspectCaptureBuild('.',{}),/catalog/);
});
test('game absent, ambiguous target or observer conflict never clears cleanup gate',async()=>{
  for(const message of ['Expected exactly one game','Observer process 999','Module path mismatch']){
    let cleanupCalls=0;
    const r=await checkCaptureReadiness(options,adapters({inspectTarget:async()=>{throw Error(message);},assertPriorCleanup:()=>{cleanupCalls++;}}));
    assert.equal(r.canStart,false);assert.equal(failed(r,'target'),true);assert.equal(failed(r,'cleanup'),true);assert.equal(cleanupCalls,0);
  }
});
test('unconfirmed prior cleanup blocks reattachment eligibility',async()=>{
  const r=await checkCaptureReadiness(options,adapters({assertPriorCleanup:()=>{throw Error('Restart required: native restoration unconfirmed');}}));
  assert.equal(r.canStart,false);assert.equal(failed(r,'cleanup'),true);
});
test('checks each writable and system volume, including storage failures',async()=>{
  for(const lowPath of [options.dataDir,options.tempDir,options.systemRoot]){
    const r=await checkCaptureReadiness(options,adapters({diskSpace:p=>({path:p,availableBytes:p===lowPath?0:10*1024**3})}));
    assert.equal(r.canStart,false);assert.equal(failed(r,'storage'),true);assert.match(r.checks.find(c=>c.id==='storage').message,new RegExp(lowPath));
  }
  const r=await checkCaptureReadiness(options,adapters({diskSpace:()=>{throw Error('Volume inaccessible');}}));assert.equal(r.canStart,false);
});
test('existing raw, journal, manifest and helper-temp paths are never reused',async()=>{
  for(const prefix of ['capture-','journal-'])for(const suffix of ['.ndjson','.ndjson.session.json']){
    const existing=path.join(options.dataDir,prefix+sessionId+suffix);
    const r=await checkCaptureReadiness(options,adapters({exists:p=>p===existing}));assert.equal(r.canStart,false);assert.equal(failed(r,'paths'),true);
  }
  const r=await checkCaptureReadiness(options,adapters({exists:p=>p===options.tempDir}));assert.equal(r.canStart,false);assert.equal(failed(r,'storage'),true);
});
test('lease conflicts and release failures are blockers, not ignored warnings',async()=>{
  for(const phase of ['acquire','release']){
    const r=await checkCaptureReadiness(options,adapters({acquireLease:async()=>{if(phase==='acquire')throw Error('EADDRINUSE');return {release:async()=>{throw Error('release failed');}};}}));
    assert.equal(r.canStart,false);assert.equal(failed(r,'observer_port'),true);assert.equal(failed(r,'viewer_port'),true);
  }
});
test('viewer may not collide with observer lock; invalid output identity fails closed',async()=>{
  for(const port of [39617,0,65536,1.5])assert.equal((await checkCaptureReadiness({...options,port},adapters())).canStart,false);
  assert.equal((await checkCaptureReadiness({...options,sessionId:'../../existing'},adapters())).canStart,false);
});
test('readiness runs fresh checks on every invocation; no cached approval',async()=>{
  let compatible=true;
  const a=adapters({inspectBuild:()=>({matches:compatible,installedBuild:{},supportedBuild:{},files:[]})});
  assert.equal((await checkCaptureReadiness(options,a)).canStart,true);compatible=false;assert.equal((await checkCaptureReadiness(options,a)).canStart,false);
});
test('both actual file hashes are inspected without modifying any game bytes',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-readiness-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const metadata='Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat',hashes={};
  for(const relative of ['GameAssembly.dll',metadata]){const file=path.join(dir,relative);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,relative);hashes[relative]=crypto.createHash('sha256').update(relative).digest('hex');}
  const before=Object.keys(hashes).map(p=>fs.readFileSync(path.join(dir,p)));
  assert.equal(inspectCaptureBuild(dir,{hashes}).matches,true);
  assert.deepEqual(Object.keys(hashes).map(p=>fs.readFileSync(path.join(dir,p))),before);
  const altered={...hashes,[metadata]:'0'.repeat(64)};const mismatch=inspectCaptureBuild(dir,{hashes:altered});
  assert.equal(mismatch.matches,false);assert.equal(mismatch.files.find(f=>f.file===metadata).observed,hashes[metadata]);
});
test('shipped preflight has no native binding, native injection, journal or save writes',()=>{
  const source=fs.readFileSync(new URL('../capture-preflight.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(source,/import\s*\(['"]frida|from\s*['"]frida|Interceptor\.|\.attach\(|writeFile|mkdir|openJournal|createManifest/);
  const collector=fs.readFileSync(new URL('../capture.mjs',import.meta.url),'utf8');
  assert.ok(collector.indexOf('if(!readiness.canStart)')<collector.indexOf("import('frida')"));
});
