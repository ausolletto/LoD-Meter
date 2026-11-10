import fs from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const r=read('flame-success-result.json');
test('Flame Gem identity and battle gates lead to the numbered opening request',()=>{
 const bySeq=n=>r.rows.find(e=>e.seq===n);
 assert.equal(bySeq(2417).treasureId,31);assert.equal(bySeq(2417).slotIndex,4);
 assert.equal(bySeq(2424).equipped,true);assert.equal(bySeq(2424).manager.initialized,true);
 assert.equal(bySeq(2423).spawnedThisBattle,false);assert.equal(bySeq(2423).spawnInProgress,false);assert.equal(bySeq(2423).inWave,true);
 assert.equal(bySeq(2426).groupId,30000031);assert.equal(bySeq(2426).hardcodedSummonId,'7003');assert.equal(bySeq(2426).requestedCount,2);
 const queue=r.calls.find(e=>e.function==='ElementalSummonSpawnUtility.EnqueueOpeningSummons');
 assert.equal(queue.caller.call.rva,'0x97d4bb');assert.equal(queue.caller.call.target,'0x5c5cb0');
});
test('two complete object generations lack Castle components and retain null sourceHero',()=>{
 const keys=[...new Set(r.samples.map(e=>e.summon.object+':'+e.summon.generation))];assert.equal(keys.length,2);
 for(const key of keys){const es=r.samples.filter(e=>e.summon.object+':'+e.summon.generation===key);assert.deepEqual(es.map(e=>e.stage),['post-init','post-controller-init','pre-disable']);
  for(const e of es){assert.equal(e.summon.generation,1);assert.equal(e.summon.sourceHero,'0x0');assert.equal(e.summon.sourceHeroId,null);
   assert.ok(e.components.own.some(c=>c.type==='.CombatSummonController'));
   assert.ok(!e.components.own.some(c=>['.HeroStatSystem','.HeroEquipStatResolver'].includes(c.type)));
   for(const c of ['heroStatSystem','equipmentResolver'])for(const direction of ['children','parents'])assert.deepEqual(e.components[c][direction],[]);
   assert.deepEqual(e.poolsBefore,e.poolsAfter);
  }
 }
});
test('direct creation preserves pools without hiding unrelated HP contributor transitions',()=>{
 assert.equal(r.calls.length,12);for(const e of r.calls)assert.deepEqual(e.before,e.after);
 assert.equal(r.validation.nestedContributorCallbacks,0);
 const transitions=r.rows.filter(e=>e.kind==='contributor'&&e.key===-2200452);assert.equal(transitions.length,2);
 assert.deepEqual(transitions.map(e=>e.after.total.hpPctPoints-e.before.total.hpPctPoints),[-30,30]);
 for(const e of transitions)assert.deepEqual(e.before.equipment,e.after.equipment);
 const p=read('summon-profiles.json').profiles.find(p=>p.summonId===7003);assert.equal(p.selfEquipmentContribution.status,'inferred');
 assert.equal(read('findings.json').findings.find(f=>f.id==='castle.summon-self-contribution-7003').calculatorSafe,false);
});
