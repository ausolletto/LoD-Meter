import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {contract,restorationRanges,compareNativeRestoration} from '../research/phase51/observe.mjs';
import {buildResearchBundle} from '../research/phase51/bundle.mjs';
import {assertPriorCleanup,identityAgent} from '../target-guard.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
test('independent restoration requires all exact ranges and retains expected/observed bytes',()=>{
 const rows=restorationRanges().map(g=>({rva:g.rva,observed:[...g.bytes]}));assert.equal(compareNativeRestoration(rows).ok,true);
 rows[0].observed[0]=0xe9;const result=compareNativeRestoration(rows);assert.equal(result.ok,false);assert.equal(result.mismatches[0].rva,'0xcd60c0');assert.equal(result.mismatches[0].expected[0],72);assert.equal(result.mismatches[0].observed[0],233);
 assert.throws(()=>compareNativeRestoration(rows.slice(1)),/Incomplete/);rows[0].observed[0]=NaN;assert.throws(()=>compareNativeRestoration(rows),/Invalid/);
});
test('research stop tries every owned detach after errors, flushes data and is idempotent',()=>{
 const source=buildResearchBundle(root,contract).source,tail=source.slice(source.indexOf('let researchStopResult;')),calls=[];
 const ctx=vm.createContext({rpc:{},start(){},enabled:true,phase51:{stop(){calls.push('stop');throw Error('stop failed');}},attributionHooks:{drain(){calls.push('drain');}},listeners:[{detach(){calls.push('first');throw Error('detach failed');}},{detach(){calls.push('second');}}],Interceptor:{flush(){calls.push('flush');}},emit(){calls.push('event');},flush(){calls.push('events');}});
 vm.runInContext(tail,ctx);assert.throws(()=>ctx.rpc.exports.stop(),/stop failed.*detach failed/);assert.deepEqual(calls,['stop','drain','first','second','flush','event','events']);assert.equal(ctx.enabled,false);assert.throws(()=>ctx.rpc.exports.stop(),/stop failed/);assert.equal(calls.length,7);assert(!tail.includes('verifyRestored'));
});
test('owned duplicate interceptors are rejected before the second attachment',()=>{
 const source=buildResearchBundle(root,contract).source,start=source.indexOf('const researchAddresses='),end=source.indexOf('\n',start);let attaches=0;
 const ctx=vm.createContext({listeners:[],Interceptor:{attach(){attaches++;return {detach(){}};}}});vm.runInContext(source.slice(start,end),ctx);
 const m={address:{toString:()=> '0xcd60c0'}};ctx.attach(m,{});assert.throws(()=>ctx.attach(m,{}),/Overlapping/);assert.equal(attaches,1);
});
test('independent probe reads bounded native bytes without interceptors or game writes',()=>{
 let reads=0;const ctx=vm.createContext({rpc:{},Process:{getModuleByName:()=>({size:0x1000000,base:{add:()=>({readByteArray:n=>{reads++;return Uint8Array.from({length:n},()=>0x48).buffer;}})}})},Uint8Array});vm.runInContext(identityAgent,ctx);
 assert.equal(ctx.rpc.exports.readCode([{rva:'0xcd60c0',length:16}])[0].observed.length,16);assert.equal(reads,1);assert.throws(()=>ctx.rpc.exports.readCode([{rva:'0xcd60c0',length:65}]),/Invalid/);assert(!/Interceptor|writeByteArray/.test(identityAgent));
});
test('durable unconfirmed cleanup blocks same game after collector exit; process restart required',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-quarantine-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));const target={pid:123,path:path.resolve('game.exe'),startedAt:'2026-11-10T20:05:31Z'},file=path.join(dir,'capture-old.ndjson.session.json');
 fs.writeFileSync(file,JSON.stringify({sessionId:'old',target,cleanupConfirmed:false,status:'incomplete'}));assert.throws(()=>assertPriorCleanup(target,dir),/cleanup unconfirmed/);
 assert.throws(()=>assertPriorCleanup({...target,pid:456},dir),/cleanup unconfirmed/);assert.equal(assertPriorCleanup({...target,startedAt:'2026-11-10T21:00:00Z'},dir).priorCleanupClear,true);
 fs.writeFileSync(file,'{"truncated":');assert.throws(()=>assertPriorCleanup(target,dir),/Cannot verify/);
});
