import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {heroScalarDamage} from '../combat-mechanics.mjs';
import {simulate} from '../simulator.mjs';
const fixture=JSON.parse(fs.readFileSync(new URL('../samples/live-scalar-fixtures.json',import.meta.url)));
test('held-out native finalDamage agrees for every supported-element live snapshot',()=>{
 assert.equal(fixture.rows.length,1315);
 for(const row of fixture.rows){const predicted=heroScalarDamage(row.input).damage;assert.ok(Math.abs(predicted-row.expectedFinalDamage)/Math.max(1,Math.abs(row.expectedFinalDamage))<2e-5,row.id);}
});
test('scalar profile rejects unresolved elements and missing inputs',()=>{
 const input=fixture.rows[0].input;assert.throws(()=>heroScalarDamage({...input,element:'冰'}),/Unresolved/);assert.throws(()=>heroScalarDamage({...input,independentFlat:undefined}),/Finite/);
});
test('simulator consumes build-bound scalar profile and requires matching hashes',()=>{
 const row=fixture.rows.find(r=>r.input.critical),input=row.input;
 const data={heroes:[{HeroId:'1',Skill:'1',Element:input.element}],skillLevels:{1:[{Id:'1',SkillLevel:1,EffectType:'伤害',EffectParam:'100',Actived:0}]}};
 const save={roster:[{id:'1'}]},scenario={duration:1,buildHashes:fixture.buildHashes,units:{1:{attackPower:input.attackFlat,attacksPerSecond:1,critRate:1,critMultiplier:input.criticalMultiplier,skills:[{groupId:'1',level:1,scalarProfile:{...input,criticalOnlyPercentPoints:[]}}]}}};
 const prediction=simulate({data,save,scenario});assert.ok(Math.abs(prediction.totalDamage-row.expectedFinalDamage)/row.expectedFinalDamage<2e-5);assert.match(prediction.rows[0].basis.damageModel,/verified/);
 assert.throws(()=>simulate({data,save,scenario:{...scenario,buildHashes:{}}}),/hashes/);
});

test('native resistance branch transcription keeps independent percentage separate from defense',()=>{
 const input={element:'火',attackFlat:100,attackPercentPoints:0,damagePercentPoints:0,elementPercentPoints:0,coefficient:1,normalRateMultiplier:1,critical:false,criticalMultiplier:1.5,defense:1000,resist01:0.6,penetration01:0,independentPercentPoints:10,independentFlat:7,conditionalPercentPoints:[]};
 assert.equal(heroScalarDamage(input).damage,31);assert.equal(heroScalarDamage({...input,penetration01:0.1}).damage,41);
});
