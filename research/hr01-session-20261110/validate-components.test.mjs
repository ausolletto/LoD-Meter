import fs from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const ids=['7008','7011','7013'];
const captures=['component-probe.json','component-probe-positive-controls.json'].map(read);
test('three observed summon profiles lack Castle registration components at sampled lifecycle stages',()=>{
 for(const p of captures){assert.deepEqual(p.errors,[]);assert.deepEqual(p.scriptErrors,[]);
  for(const id of ids){const samples=p.rows.filter(e=>e.kind==='component-sample'&&e.summon.summonId===id);
   assert.ok(samples.some(e=>e.stage==='post-init'));assert.ok(samples.some(e=>e.stage==='pre-disable'));
   if(id!=='7013')assert.ok(samples.some(e=>e.stage==='post-controller-init'));
   for(const e of samples){assert.ok(e.components.own.some(c=>c.type==='.SummonUnit'));
    for(const c of ['heroStatSystem','equipmentResolver'])for(const direction of ['children','parents'])assert.deepEqual(e.components[c][direction],[]);
    assert.ok(!e.components.own.some(c=>['.HeroStatSystem','.HeroEquipStatResolver'].includes(c.type)));
    assert.deepEqual(e.poolsBefore,e.poolsAfter);
   }
  }
 }
});
test('typed query positive controls find the expected components on each source hero',()=>{
 const p=captures[1];for(const id of ids){const samples=p.rows.filter(e=>e.kind==='component-sample'&&e.summon.summonId===id);assert.ok(samples.length);
  for(const e of samples)for(const [key,type] of Object.entries({heroChildren:'.HeroStatSystem',heroParents:'.HeroStatSystem',resolverChildren:'.HeroEquipStatResolver',resolverParents:'.HeroEquipStatResolver'})){
   const found=e.components.positiveControls[key];assert.ok(found.length>0);assert.ok(found.every(x=>x.type===type));
   assert.ok(found.every(x=>e.components.sourceOwn.some(s=>s.pointer===x.pointer&&s.type===type)));
  }
 }
});
test('captured summon caller edges agree with native opcodes and preserve separate spawn routes',()=>{
 const expected={'7008':{group:'0x8992f6',setup:'0x5c7804',groupId:103101},'7011':{group:'0x87cb0b',setup:'0x5c7804',groupId:101402},'7013':{setup:'0x8b916c',groupId:101201}};
 const evidence=read('native-caller-evidence.json');
 for(const p of captures)for(const [id,edge]of Object.entries(expected)){
  const init=p.rows.find(e=>e.kind==='call'&&e.function==='SummonUnit.Init'&&e.summon?.summonId===id);assert.ok(init);
  assert.equal(init.caller.call.rva,'0x5d6f71');assert.equal(init.caller.call.target,'0x5d2e70');
  const setup=p.rows.find(e=>e.kind==='call'&&e.function==='SummonerStatResolver.SetupSummonUnit'&&e.summon?.summonId===id);assert.ok(setup);
  assert.equal(setup.caller.call.rva,edge.setup);assert.equal(setup.caller.call.target,'0x5d6bb0');
  if(edge.group){const spawn=p.rows.find(e=>e.kind==='call'&&e.function==='ElementalSummonSpawnUtility.SpawnCombatSummonAt'&&e.caller.call?.rva===edge.group);assert.ok(spawn);assert.equal(spawn.caller.call.target,'0x5c73a0');}
  const site=edge.group||edge.setup,owner=evidence.owners.find(o=>o.callSite===site);assert.equal(owner.owner.class,'SkillGroup_'+edge.groupId);
 }
 for(const p of captures){assert.equal(p.rows.filter(e=>e.kind==='contributor'&&e.scopes.length).length,0);for(const e of p.rows.filter(e=>e.kind==='call'))assert.deepEqual(e.before,e.after);}
});
test('sampled Ice Pillar path is distinct from combat-controller summons and anonymous captain body',()=>{
 const samples=captures.flatMap(p=>p.rows.filter(e=>e.kind==='component-sample'));
 for(const e of samples.filter(e=>ids.includes(e.summon.summonId))){const has=e.components.own.some(c=>c.type==='.CombatSummonController');assert.equal(has,e.summon.summonId!=='7013');}
 assert.ok(samples.some(e=>!e.summon.summonId&&e.components.own.some(c=>c.type==='.CaptainController')));
});
test('native call-site bytes are disk-verified; observer-patched entry is kept separate',()=>{
 const v=read('component-validation.json');assert.deepEqual(v.unexpectedByteMismatches,[]);assert.equal(v.callSitesChecked,6);assert.deepEqual(v.callSiteByteMismatches,[]);
 assert.deepEqual(v.instrumentedEntryMismatches.map(x=>x.rva),['0x5d2e70']);
});
