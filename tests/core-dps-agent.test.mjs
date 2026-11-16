import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {detachCoreListeners} from '../research/core-dps/accounting.mjs';

const agent=fs.readFileSync(new URL('../research/core-dps/agent.js',import.meta.url),'utf8');
const functionSource=(name,next)=>agent.slice(agent.indexOf('function '+name+'('),agent.indexOf('function '+next+'('));
function stopFixture({detachFailure=false,open=0}={}){
 const calls=[];const state={stopped:false,faulted:false,stopError:null,active:true,timer:null,hits:{openCount:()=>open},listeners:[{detach(){calls.push('first');if(detachFailure)throw Error('first detach failed');}},{detach(){calls.push('second');}}],detachCoreListeners,Interceptor:{flush(){calls.push('interceptor-flush');}},emit(){calls.push('end-capability');},flush(){calls.push('event-flush');},clearInterval(){calls.push('timer-clear');}};
 const stop=vm.runInNewContext(functionSource('stop','start')+'\nstop',state);
 return {stop,calls,state};
}
test('actual agent stop preserves failed cleanup across repeated calls',()=>{
 const f=stopFixture({detachFailure:true});
 assert.throws(f.stop,/first detach failed/);
 assert.deepEqual(f.calls,['first','second','interceptor-flush','end-capability','event-flush']);
 const before=[...f.calls];assert.throws(f.stop,/first detach failed/);assert.deepEqual(f.calls,before);
 assert.equal(f.state.active,false);
});
test('open terminal scopes remain a stop failure after they disappear',()=>{
 const f=stopFixture({open:1});assert.throws(f.stop,/Open HP scopes/);
 f.state.hits.openCount=()=>0;assert.throws(f.stop,/Open HP scopes/);
 assert.equal(f.calls.filter(c=>c==='first').length,1);
});
test('actual successful agent stop is idempotent',()=>{
 const f=stopFixture();assert.equal(f.stop(),true);assert.equal(f.stop(),true);
 assert.equal(f.calls.filter(c=>c==='first').length,1);assert.equal(f.calls.filter(c=>c==='event-flush').length,1);
});
function ownerFixture(){
 const reads={stat:0,cached:0};
 const owner=vm.runInNewContext(functionSource('owner','hpPair')+'\nowner',{classes:new Map([['HeroUnit','hero-type']]),ap:{objectClass:p=>p.klass,assignable:(_,c)=>c.hero,name:c=>({readUtf8String:()=>c.name}),namespace:c=>({readUtf8String:()=>c.namespace})},text:v=>v,ownerGetter:p=>{reads.stat++;return p.stat;},cachedGetter:p=>{reads.cached++;return p.cached;}});
 const pointer=({stat='3003',cached='2010',hero=true}={})=>({stat,cached,klass:{hero,name:hero?'HeroUnit':'ForeignSource',namespace:''},isNull:()=>false,toString:()=> '0x1234'});
 return {owner,reads,pointer};
}
test('owner diagnostics preserve distinct native, cached and stat-owner identity without inferring origin',()=>{
 const f=ownerFixture(),e=f.owner(f.pointer());assert.equal(e.ownerId,'3003');assert.equal(e.statOwnerHeroId,'3003');assert.equal(e.cachedHeroId,'2010');assert.equal(e.nativePointer,'0x1234');assert.equal(e.className,'HeroUnit');assert.equal(e.mapping,'stat-owner');assert.equal(e.originalSourceProven,false);assert.equal(e.rewardOwnershipProven,false);assert.deepEqual(f.reads,{stat:1,cached:1});
});
test('null, non-Hero and unresolved sources preserve unknown ownership',()=>{
 const f=ownerFixture();assert.equal(f.owner(null).mapping,'null-pointer');
 const foreign=f.owner(f.pointer({hero:false}));assert.equal(foreign.mapping,'non-hero');assert.equal(foreign.ownerId,null);assert.equal(foreign.className,'ForeignSource');assert.deepEqual(f.reads,{stat:0,cached:0});
 assert.equal(f.owner(f.pointer({stat:null,cached:null})).ownerId,null);
 assert.equal(f.owner(f.pointer({stat:'invalid',cached:'2010'})).ownerId,null);
 const fallback=f.owner(f.pointer({stat:null,cached:'2010'}));assert.equal(fallback.ownerId,'2010');assert.equal(fallback.mapping,'cached-hero-fallback');assert.equal(fallback.originalSourceProven,false);
});
