import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import crypto from 'node:crypto';
import {verifyBuild,verifyTarget,checkFilesUnchanged,acquireObserverLease,identityAgent} from '../target-guard.mjs';
const root=path.resolve('test-game');
const target=()=>({pid:123,startedAt:'2026-11-10T00:00:00Z',path:path.join(root,'Legend of Defenders.exe'),modules:[{name:'GameAssembly.dll',path:path.join(root,'GameAssembly.dll'),base:'0x1234',size:1000}],observers:[]});
test('target PID, creation identity, actual module path, base and architecture must agree',()=>{
 const t=target(),attached={...t,arch:'x64',platform:'windows'};assert.equal(verifyTarget(t,root,{attached}),t);
 for(const patch of [{pid:124},{path:path.resolve('other-game.exe')},{arch:'ia32'},{modules:[{...t.modules[0],path:path.resolve('wrong.dll')}]},{modules:[{...t.modules[0],base:'0xffff'}]}])assert.throws(()=>verifyTarget(t,root,{attached:{...attached,...patch}}),/mismatch/);
 assert.throws(()=>verifyTarget({...t,startedAt:'different'},root,{prior:t}),/restarted/);
 assert.throws(()=>verifyTarget({...t,modules:[]},root),/mismatch/);
});
test('known or uninspectable conflicting observers fail closed',()=>{
 const t=target();for(const command of ['node capture.mjs','python observe.py','frida-trace -p 123',null])assert.throws(()=>verifyTarget({...t,observers:[{pid:999,command}]},root),/observer/);
 assert.doesNotThrow(()=>verifyTarget({...t,observers:[{pid:999,command:'node unrelated-server.mjs'}]},root));
 assert.doesNotThrow(()=>verifyTarget({...t,observers:[{pid:999,parentPid:process.pid,name:'frida-helper-64.exe',command:'frida-helper-64.exe'}]},root));
 assert.throws(()=>verifyTarget({...t,observers:[{pid:999,parentPid:0,name:'frida-helper-64.exe',command:'frida-helper-64.exe'}]},root),/observer/);
 for(const checkInstrumentation of [true,false])assert.throws(()=>verifyTarget({...t,modules:[...t.modules,{name:'MonoDataCollector64.dll'}]},root,{checkInstrumentation}),/instrumentation/);
});
test('module/file build hashes are mandatory and changes fail closed',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-build-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));const hashes={};for(const name of ['GameAssembly.dll','global-metadata.dat']){fs.writeFileSync(path.join(dir,name),name);hashes[name]=crypto.createHash('sha256').update(name).digest('hex');}
 const verified=verifyBuild(dir,hashes);assert.doesNotThrow(()=>checkFilesUnchanged(verified));fs.appendFileSync(path.join(dir,'GameAssembly.dll'),'changed');assert.throws(()=>verifyBuild(dir,hashes),/build changed/);assert.throws(()=>checkFilesUnchanged(verified),/changed/);
});
test('cooperative observer lease excludes a second host and releases idempotently',async()=>{
 const first=await acquireObserverLease();try{await assert.rejects(acquireObserverLease(),/EADDRINUSE/);}finally{await first.release();await first.release();}const second=await acquireObserverLease();await second.release();
});
test('verification bootstrap contains no hooks, native calls or game writes',()=>{
 assert.match(identityAgent,/Process\.id/);assert.match(identityAgent,/Process\.enumerateModules/);for(const forbidden of ['Interceptor','NativeFunction','writePointer','writeByteArray','Memory.patchCode'])assert.equal(identityAgent.includes(forbidden),false);
});

test('desktop exit and PID reuse cannot leave its collector observing indefinitely',()=>{
 const t={...target(),owner:{pid:42,startedAt:'before-collector',validParent:true}};assert.doesNotThrow(()=>verifyTarget(t,root,{parentPid:42}));
 assert.throws(()=>verifyTarget({...t,owner:null},root,{parentPid:42}),/desktop/);
 assert.throws(()=>verifyTarget({...t,owner:{...t.owner,startedAt:'new-process'}},root,{prior:t,parentPid:42}),/desktop/);
 assert.throws(()=>verifyTarget({...t,owner:{...t.owner,validParent:false}},root,{parentPid:42}),/desktop/);
});
