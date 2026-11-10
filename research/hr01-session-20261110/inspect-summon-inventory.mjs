import fs from 'node:fs';
import crypto from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
const dir=new URL('./',import.meta.url),tables=JSON.parse(fs.readFileSync('research/config-tables.json')).tables;
const mappings=JSON.parse(fs.readFileSync('research/name-id-mappings.json'));
const locPath=mappings.sources.find(s=>s.role.startsWith('Existing archived')).file;
const loc=new Map(JSON.parse(fs.readFileSync(locPath)).loc.map(r=>[r.key,r.en]));
const source='C:/Users/<USER>/AppData/LocalLow/PressStart/Legend of Defenders/gamedata/save.sqlite';
const db=new DatabaseSync(source,{readOnly:true});let modules,items;
try{db.exec('BEGIN');modules=db.prepare("SELECT id,json FROM modules WHERE id IN ('heroSelect','talent','treasure') ORDER BY id").all();items=db.prepare('SELECT id,json FROM equipment ORDER BY id').all();db.exec('COMMIT');}finally{db.close();}
const states=Object.fromEntries(modules.map(r=>[r.id,JSON.parse(r.json)])),gear=items.map(r=>({uid:r.id,...JSON.parse(r.json)}));
const allSpawnRows=tables.OtherSkillConfig.filter(r=>String(r.SummonerId??'').trim());
const activeSlots=states.heroSelect.slotHeroMap??{},activeWeapons=states.heroSelect.heroWeaponMap??{};
const equippedUids=new Set(Object.values(activeSlots).filter(Boolean).flatMap(id=>Object.values(activeWeapons[id]??{}).filter(Boolean)));
const gearGroups=[...new Set(gear.flatMap(x=>x.skillIds??[]))];
const gearSummonEffects=tables.OtherSkillConfig.filter(r=>gearGroups.includes(Number(r.GroupId))&&(/召唤/.test(r.Name+' '+r.Desc)||r.SummonerId)).map(row=>({row,englishName:loc.get(row.NameLocKey),items:gear.filter(x=>(x.skillIds??[]).includes(Number(row.GroupId))).map(x=>({uid:x.uid,itemId:x.itemId,equipConfigId:x.equipConfigId,currentlyEquipped:equippedUids.has(x.uid),skillIds:x.skillIds}))}));
// The top-level legacy talent list can be empty while presets contain learned nodes.
// Inventory availability uses the union; do not guess whether currentPresetIndex is zero- or one-based.
const ownedTalentIds=new Set([...(states.talent.unlockedNodeIds??[]),...(states.talent.presets??[]).flatMap(p=>p.unlockedNodeIds??[])].map(Number));
const talentNodes=tables.TalentNodeConfig.filter(r=>ownedTalentIds.has(r.Id));
const talentSummonEffects=talentNodes.flatMap(node=>tables.OtherSkillConfig.filter(r=>String(node.EffectParam).split(',').includes(String(r.GroupId))&&(/召唤/.test(r.Name+' '+r.Desc)||r.SummonerId)).map(row=>({node,row,englishName:loc.get(row.NameLocKey)})));
const treasures=tables.TreasureConfig.map(row=>({row,englishName:loc.get(row.NameLocKey),unlocked:states.treasure.unlockedMap?.[row.Id]===true,equipped:(states.treasure.equippedIds??[]).includes(row.Id),summonConfig:allSpawnRows.filter(s=>String(s.GroupId)===String(row.SkillId))}));
const selected=treasures.filter(t=>t.summonConfig.length);
const result={schemaVersion:1,taskId:'HR01',at:new Date().toISOString(),source,readOnly:true,transaction:'Single read transaction; no save edits',logicalSnapshotSha256:crypto.createHash('sha256').update(JSON.stringify(modules)).update(JSON.stringify(items)).digest('hex'),equipmentCount:gear.length,gearSkillGroupCount:gearGroups.length,activeRoster:activeSlots,activeEquipment:Object.fromEntries(Object.entries(activeWeapons).filter(([id])=>Object.values(activeSlots).includes(id))),gearSummonEffects,talentSummonEffects,talent:{...states.talent,unionNodeCount:ownedTalentIds.size,scope:'Availability across saved presets; active preset index convention not inferred from empty legacy top-level list.'},treasure:{...states.treasure},treasureSummonSources:selected,currentTreasures:treasures.filter(t=>t.equipped),labelSource:{file:locPath,status:'Archived English localization labels only; not mechanics proof'},status:'Inventory and config joins confirmed; activation semantics require native verification'};
fs.writeFileSync(new URL('summon-inventory.json',dir),JSON.stringify(result,null,2));
console.log(JSON.stringify({at:result.at,equipmentCount:gear.length,currentTreasures:result.currentTreasures.map(x=>({id:x.row.Id,name:x.englishName,skill:x.row.SkillId})),sources:selected.map(x=>({id:x.row.Id,name:x.englishName,unlocked:x.unlocked,equipped:x.equipped,isOn:x.row.isOn,skills:x.summonConfig.map(r=>({id:r.Id,group:r.GroupId,summon:r.SummonerId,count:r.SummonNum}))})),gearSummonEffects:gearSummonEffects.map(x=>({group:x.row.GroupId,name:x.englishName,count:x.items.length})),talentSummonEffects:talentSummonEffects.map(x=>({node:x.node.Id,group:x.row.GroupId,name:x.englishName}))},null,2));
