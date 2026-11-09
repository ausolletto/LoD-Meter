import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {simulate,compare,loadSave} from '../simulator.mjs';
import {Meter} from '../engine.mjs';
const data={heroes:[{HeroId:'1014',Skill:'1014,101401',Element:'冰'}],skillLevels:{1014:[{Id:'14',SkillLevel:1,EffectType:'伤害',EffectParam:'75',Actived:0}],101401:[{SkillLevel:1,EffectType:'',EffectParam:''}]}};
const save={roster:[{id:'1014',level:14407}]};
const stats={attackPower:100,attacksPerSecond:2,critRate:0.5,critMultiplier:2,normalSkillLevel:1,damageMultipliers:{冰:0.8}};
test('finite horizon expected crit damage agrees with independently constructed hits',()=>{
 const p=simulate({data,save,scenario:{duration:10,units:{1014:stats}}});assert.equal(p.totalDamage,1800);assert.equal(p.rows[0].hits,20);
 const m=new Meter();m.ingest({kind:'capability',t:0,metric:'capture',available:true});for(let i=1;i<=20;i++)m.ingest({kind:'damage',id:String(i),t:i/2,amount:i%2?60:120,ownerId:'1014',source:'normal',element:'冰',actual:true});
 const report=compare(p,m.snapshot());assert.equal(report.comparableDuration,true);assert.equal(report.byDimension.ownerId[0].relativeError,0);
});
test('missing effective stats or specialized skills do not produce invented zero predictions',()=>{
 assert.equal(simulate({data,save,scenario:{duration:10,units:{}}}).totalDamage,null);
 const p=simulate({data,save,scenario:{duration:10,units:{1014:{...stats,skills:[{groupId:'101401',level:1}]}}}});assert.equal(p.totalDamage,null);assert.match(p.unavailable[0].reason,/specialized/);
 assert.throws(()=>simulate({data,save,scenario:{duration:10,units:{1014:{...stats,critRate:2}}}}));
});
test('SQLite roster and equipment are loaded read-only without changing save bytes',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lod-save-test-')),file=path.join(dir,'save.sqlite');
 try{const db=new DatabaseSync(file);db.exec('CREATE TABLE modules(id TEXT,json TEXT);CREATE TABLE equipment(id TEXT,json TEXT)');db.prepare('INSERT INTO modules VALUES (?,?)').run('heroSelect',JSON.stringify({slotHeroMap:{hero:'1014'},heroLevelMap:{1014:123},heroWeaponMap:{1014:{weapon:'uid'}}}));db.prepare('INSERT INTO equipment VALUES (?,?)').run('uid',JSON.stringify({skillIds:['orange']}));db.close();const before=fs.readFileSync(file);const s=loadSave(file);assert.equal(s.roster[0].level,123);assert.deepEqual(s.roster[0].equipment[0].data.skillIds,['orange']);assert.deepEqual(fs.readFileSync(file),before);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
