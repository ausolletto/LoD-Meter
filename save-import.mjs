import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';import {DatabaseSync} from 'node:sqlite';
const catalog=JSON.parse(fs.readFileSync(new URL('./combat-reference-catalog.json',import.meta.url)));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
export function decodeSaveRows(modules,equipment,{source,catalogData=catalog}={}){
 const exact=text=>JSON.parse(text,(_k,v,ctx)=>typeof v==='number'?ctx.source:v);
 const m=Object.fromEntries(modules.map(r=>[r.id,exact(r.json)])),h=m.heroSelect;
 if(!h||!Array.isArray(h.teams)||!h.teams.length)throw Error('Unsupported save schema: heroSelect.teams missing');
 const eq=new Map(equipment.map(r=>[r.id,exact(r.json)])),lookup=(kind,id)=>catalogData[kind].find(x=>String(x.id)===String(id));const warnings=[];
 function item(uid,slot){const e=eq.get(uid);if(!e){warnings.push('Missing equipped UID '+uid);return {uid,slot,available:false};}
  const conf=lookup('equipment',e.equipConfigId),rarity=lookup('items',e.itemId);
  const stat=a=>{const c=lookup('attributes',a.attrType);return {rawStatId:a.attrType,rawValue:a.value,label:c?.label||'Unknown stat '+a.attrType,effect:c?.effect??null,unit:c?.unit??null,configVerified:!!c};};
  return {slot,uid,itemId:e.itemId,configId:e.equipConfigId,name:conf?.name||'Unknown item '+e.equipConfigId,originalName:conf?.originalName??null,rarityCode:rarity?.rarity??null,enhancement:e.enhanceLevel,main:(e.mainAttrs||[]).map(stat),sub:(e.subAttrs||[]).map(stat),orangeSkills:(e.skillIds||[]).map(id=>lookup('skills',id)||{id,name:'Unknown skill '+id}),runeId:e.runeId??null,available:true};
 }
 const treasure=id=>lookup('treasures',id)||{id,name:'Unknown treasure '+id};
 const presets=h.teams.map((p,i)=>({number:i+1,name:p.name||'Preset '+(i+1),units:Object.entries(p.slotHeroMap||{}).filter(([,id])=>id).map(([slot,id])=>{const c=lookup('units',id);return {slot,id,name:c?.name||id,type:c?.type??null,supportGem:c?.type==='辅助塔',level:h.heroLevelMap?.[id]??null,stars:h.heroStarMap?.[id]??null,equipment:Object.entries(p.heroWeaponMap?.[id]||{}).filter(([,uid])=>uid).map(([slot,uid])=>item(uid,slot))};})}));
 if(presets.length!==10)warnings.push('Expected ten presets; found '+presets.length);for(const p of presets)if(p.units.length!==17)warnings.push('Preset '+p.number+' has '+p.units.length+' deployed entries');
 return {schemaVersion:1,source,presets,savedCurrentTeamIndex:h.currentTeamIndex,treasures:{association:'Separate save module; treasure preset indices are not automatically associated with hero presets.',savedCurrentPresetIndex:m.treasure?.currentPresetIndex??null,current:(m.treasure?.equippedIds||[]).map(treasure),presets:(m.treasure?.presets||[]).map((p,i)=>({number:i+1,name:p.name||'Treasure preset '+(i+1),items:(p.equippedIds||[]).map(treasure)}))},warnings,configProvenance:catalogData.provenance,historicalEquipmentConfirmed:false};
}
export function importSave(file,{tempRoot=process.env.TMPDIR||process.env.TEMP||os.tmpdir()}={}){
 const sourcePath=path.resolve(file);for(const suffix of ['-wal','-journal'])if(fs.existsSync(sourcePath+suffix)&&fs.statSync(sourcePath+suffix).size>0)throw Error('Save has an active WAL/journal. Export after closing the game.');
 const before=fs.statSync(sourcePath);if(!before.isFile()||before.size>128*1024*1024)throw Error('Unsupported save size');const bytes=fs.readFileSync(sourcePath),sha256=hash(bytes);
 if(bytes.subarray(0,16).toString()!=='SQLite format 3\0')throw Error('Not a SQLite database');
 fs.mkdirSync(tempRoot,{recursive:true});const privateDir=fs.mkdtempSync(path.join(tempRoot,'lod-save-reference-')),copy=path.join(privateDir,'reference.sqlite');let db;
 try{fs.writeFileSync(copy,bytes,{flag:'wx'});db=new DatabaseSync(copy,{readOnly:true});db.exec('PRAGMA query_only=ON; PRAGMA temp_store=MEMORY;');
  const integrity=db.prepare('PRAGMA integrity_check').all();if(integrity.length!==1||Object.values(integrity[0])[0]!=='ok')throw Error('SQLite integrity check failed');
  const tables=db.prepare("SELECT name,sql FROM sqlite_master WHERE type='table'").all();for(const name of ['modules','equipment'])if(!tables.some(t=>t.name===name))throw Error('Unsupported save schema: missing '+name);
  const result=decodeSaveRows(db.prepare('SELECT id,json FROM modules').all(),db.prepare('SELECT id,json FROM equipment').all(),{source:{sha256,modifiedUtc:before.mtime.toISOString(),bytes:bytes.length,importedAt:new Date().toISOString(),integrity:'ok',schema:tables}});
  for(const suffix of ['-wal','-journal'])if(fs.existsSync(sourcePath+suffix)&&fs.statSync(sourcePath+suffix).size>0)throw Error('Source save became active during import');
  if(hash(fs.readFileSync(sourcePath))!==sha256)throw Error('Source save changed during import; discard this reference');return result;
 }finally{db?.close();if(path.dirname(privateDir)!==path.resolve(tempRoot))throw Error('Unsafe temporary cleanup path');fs.rmSync(privateDir,{recursive:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){if(!process.argv[2])throw Error('Usage: node save-import.mjs SAVE_SQLITE [PRIVATE_TEMP_FOLDER]');console.log(JSON.stringify(importSave(process.argv[2],{tempRoot:process.argv[3]})));}
