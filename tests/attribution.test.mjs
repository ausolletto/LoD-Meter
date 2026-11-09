import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const catalog=JSON.parse(fs.readFileSync(new URL('../runtime-catalog.json',import.meta.url)));
test('optional hooks match catalog signatures and synchronous scopes unwind',()=>{
 const context={};vm.createContext(context);vm.runInContext(fs.readFileSync(new URL('../attribution-hooks.js',import.meta.url),'utf8'),context);
 const hooks=new Map(),state={scopes:[]};
 const result=context.installAttributionHooks({method(cls,name,signature){const m=catalog.classes.find(c=>c.name===cls)?.methods.find(m=>m.name===name&&JSON.stringify(m.parameters.map(p=>p.type))===JSON.stringify(signature));assert.ok(m,cls+'.'+name);return {static:true,name};},attach(m,h){hooks.set(m.name,h);},thread:()=>state,safe:fn=>fn(),heroId:p=>p==='hero'?'1014':null,text:p=>p});
 assert.equal(result.installed.length,3);const h=hooks.get('ApplyHit'),call={};h.onEnter.call(call,['summon','enemy',0,'冰','hero',true]);assert.equal(state.scopes[0].ownerId,'1014');assert.equal(state.scopes[0].label,'summon');h.onLeave.call(call);assert.equal(state.scopes.length,0);
 const dot=hooks.get('ApplyDamageAndNotify');dot.onEnter.call(call,['receiver','runtime','poison',999]);assert.equal(state.scopes[0].ownerId,null);dot.onLeave.call(call);assert.equal(state.scopes.length,0);
});
test('missing optional methods leave the HP capture pipeline available',()=>{
 const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(new URL('../attribution-hooks.js',import.meta.url),'utf8'),c);const r=c.installAttributionHooks({method(){throw Error('changed build');}});assert.equal(r.installed.length,0);assert.equal(r.unavailable.length,3);
});
