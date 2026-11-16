import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {binaryUnits,unitsNumber,CoreHitScopes,detachCoreListeners} from '../research/core-dps/accounting.mjs';
const hp=(main,remainder=0)=>({main,remainder});
test('binary64 conversion preserves normal, tiny, large and signed native HP components',()=>{
  for(const n of [0,1,-1,0.1,Number.MIN_VALUE,-Number.MIN_VALUE,2**-1022,2**53,1e30,-1e30,Number.MAX_VALUE])assert.equal(unitsNumber(binaryUnits(n)),n);
  assert.throws(()=>binaryUnits(Infinity),/Nonfinite/);assert.throws(()=>binaryUnits(NaN),/Nonfinite/);
});
test('exact binary-unit sums agree with independent hardware binary64 rounding',()=>{
  let state=0x129a29f3;const next=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0;};
  const view=new DataView(new ArrayBuffer(8)),value=()=>{view.setUint32(0,next());view.setUint32(4,next());return view.getFloat64(0);};
  for(let i=0;i<4096;i++){const a=value(),b=value();if(!Number.isFinite(a)||!Number.isFinite(b))continue;for(const operand of [b,-b]){const expected=a+operand;if(Number.isFinite(expected))assert.equal(unitsNumber(binaryUnits(a)+binaryUnits(operand)),expected);else assert.throws(()=>unitsNumber(binaryUnits(a)+binaryUnits(operand)),/finite damage range/);}}
});
test('compensated HP captures small damage that a rounded getter loses at large HP',()=>{
  const h=new CoreHitScopes(),before=hp(1e30,0),after=hp(1e30,-100);
  assert.equal(before.main+before.remainder,after.main+after.remainder);
  const frame=h.enter(1,'enemy','lifetime',before,'hero');const result=h.leave(frame,'lifetime',after);
  assert.equal(result.amount,100);assert.equal(result.amountPrecision,'binary64-exact');assert.equal(result.ownerId,'hero');
});
test('nested same-target losses are counted once with independent owners',()=>{
  const h=new CoreHitScopes(),parent=h.enter(1,'enemy','life',hp(1000),'A'),child=h.enter(1,'enemy','life',hp(900),'B');
  const inner=h.leave(child,'life',hp(850)),outer=h.leave(parent,'life',hp(800));
  assert.equal(inner.amount,50);assert.equal(outer.amount,150);assert.equal(inner.ownerId,'B');assert.equal(outer.ownerId,'A');assert.equal(h.openCount(),0);
});
test('different targets and threads keep nested damage independent',()=>{
  const h=new CoreHitScopes(),parent=h.enter(1,'A','a',hp(100)),child=h.enter(1,'B','b',hp(200)),other=h.enter(2,'C','c',hp(300));
  assert.equal(h.leave(other,'c',hp(200)).amount,100);assert.equal(h.leave(child,'b',hp(100)).amount,100);assert.equal(h.leave(parent,'a',hp(50)).amount,50);
});
test('unknown source, proc, summon or DOT does not acquire guessed ownership or crit flags',()=>{
  const h=new CoreHitScopes(),frame=h.enter(1,'target','life',hp(1000),null),r=h.leave(frame,'life',hp(500));
  assert.equal(r.ownerId,null);assert.equal('crit' in r,false);
  const agent=fs.readFileSync(new URL('../research/core-dps/agent.js',import.meta.url),'utf8');
  assert.doesNotMatch(agent,/crit:\s*(true|false)|replaceReturn|Interceptor\.replace|writeFloat|writeDouble|writeS64/);
});
test('HP compensation renormalization without actual change adds no damage',()=>{
  const h=new CoreHitScopes(),frame=h.enter(1,'target','life',hp(1024,2));assert.equal(h.leave(frame,'life',hp(1026,0)).amount,0);
});
test('zero clamp excludes overkill and negative remainder is preserved',()=>{
  const h=new CoreHitScopes(),frame=h.enter(1,'target','life',hp(10,-2));assert.equal(h.leave(frame,'life',hp(-100)).amount,8);
});
test('rounding is declared and exact binary units retained if difference is not representable',()=>{
  const h=new CoreHitScopes(),frame=h.enter(1,'target','life',hp(1,2**-54)),r=h.leave(frame,'life',hp(0));
  assert.equal(r.amount,1);assert.equal(r.amountUnits,binaryUnits(1)+binaryUnits(2**-54));assert.equal(r.amountPrecision,'binary64-rounded-from-exact-HP-pair-delta');
});
test('ties round to even and overflowing aggregate HP differences fail closed',()=>{
  assert.equal(unitsNumber(binaryUnits(1)+binaryUnits(2**-53)),1);
  assert.equal(unitsNumber(binaryUnits(1)+3n*binaryUnits(2**-53)),1+2**-51);
  assert.throws(()=>unitsNumber(binaryUnits(Number.MAX_VALUE)*2n),/finite damage range/);
});
test('duplicate leaves, scope order violations, lifetime reuse and concurrency fail closed',()=>{
  let h=new CoreHitScopes(),frame=h.enter(1,'target','life',hp(100));h.leave(frame,'life',hp(90));assert.throws(()=>h.leave(frame,'life',hp(80)),/Unbalanced/);
  h=new CoreHitScopes();frame=h.enter(1,'target','old',hp(100));assert.throws(()=>h.leave(frame,'new',hp(50)),/lifetime/);
  h=new CoreHitScopes();frame=h.enter(1,'target','life',hp(100));assert.throws(()=>h.enter(2,'target','life',hp(100)),/cross-thread/);
  const child=h.enter(1,'target','life',hp(90));assert.throws(()=>h.leave(frame,'life',hp(80)),/Unbalanced/);assert.equal(h.openCount(),2);
});
test('session models are independent and unfinished scopes remain detectable',()=>{
  const a=new CoreHitScopes(),b=new CoreHitScopes();a.enter(1,'same-address','same-life',hp(500),'A');const frame=b.enter(1,'same-address','same-life',hp(200),'B');
  assert.equal(b.leave(frame,'same-life',hp(100)).amount,100);assert.equal(a.openCount(),1);assert.equal(b.openCount(),0);
});
test('scope overflow and invalid paired HP are rejected',()=>{
  const h=new CoreHitScopes(1);h.enter(1,'A','a',hp(100));assert.throws(()=>h.enter(1,'B','b',hp(100)),/scope limit/);
  for(const pair of [hp(Infinity),hp(1,NaN),null])assert.throws(()=>new CoreHitScopes().enter(1,'A','a',pair),/HP pair/);
});
test('partial hook cleanup attempts all listeners and flush after failures',()=>{
  const calls=[];const errors=detachCoreListeners([{detach(){calls.push('a');throw Error('a failed');}},{detach(){calls.push('b');}}],()=>{calls.push('flush');throw Error('flush failed');});
  assert.deepEqual(calls,['a','b','flush']);assert.equal(errors.length,2);
});
test('event projection roundtrips retained exact HP evidence without changing numeric accounting',()=>{
  const h=new CoreHitScopes(),r=h.leave(h.enter(1,'target','life',hp(1e30)),'life',hp(1e30,-12345.5));
  const event={kind:'damage',amount:r.amount,ownerId:null,coreHit:{before:r.before,after:r.after,amountBinaryUnits:r.amountUnits.toString(),binaryUnitExponent:-1074}};
  const replay=JSON.parse(JSON.stringify(event));assert.deepEqual(replay,event);assert.equal(unitsNumber(BigInt(replay.coreHit.amountBinaryUnits)),12345.5);
});
