// Expected direct damage under an explicitly supplied effective-stat scenario.
// Does not derive unverified equipped stats from hero level or fit measured damage.
import fs from 'node:fs';
import crypto from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {loadMechanics,calculateVerified} from './mechanics.mjs';

export function loadGameData(file){
 const raw=fs.readFileSync(file,'utf8');let data;
 if(file.endsWith('.json'))data=JSON.parse(raw);
 else {
  const token='const DATA=',start=raw.indexOf(token);if(start<0)throw Error('Installed wiki DATA not found');
  let i=start+token.length,begin=i,depth=0,quoted=false,escape=false;
  for(;i<raw.length;i++){const c=raw[i];if(quoted){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')quoted=false;}else if(c==='"')quoted=true;else if(c==='{'||c==='[')depth++;else if(c==='}'||c===']'){if(--depth===0){data=JSON.parse(raw.slice(begin,i+1));break;}}}
 }
 if(!Array.isArray(data?.heroes)||!data.skillLevels)throw Error('Unsupported game data schema');
 return {heroes:data.heroes.map(({image,...h})=>h),skills:data.skills,skillLevels:data.skillLevels,provenance:{file,sha256:crypto.createHash('sha256').update(raw).digest('hex')}};
}

export function loadSave(file){
 const db=new DatabaseSync(file,{readOnly:true});
 try{
  const modules=Object.fromEntries(db.prepare('SELECT id,json FROM modules').all().map(r=>[r.id,JSON.parse(r.json)]));
  const equipment=new Map(db.prepare('SELECT id,json FROM equipment').all().map(r=>[r.id,JSON.parse(r.json)]));
  const h=modules.heroSelect;if(!h?.slotHeroMap)throw Error('Save has no active roster');
  return {file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),currentTeamIndex:h.currentTeamIndex,
   roster:Object.entries(h.slotHeroMap).filter(([,id])=>id).map(([slot,id])=>({id:String(id),slot,level:h.heroLevelMap?.[id]??null,stars:h.heroStarMap?.[id]??null,breakthrough:h.heroBreakthroughMap?.[id]??null,equipment:Object.values(h.heroWeaponMap?.[id]||{}).filter(Boolean).map(uid=>({uid,data:equipment.get(uid)??null}))})),
   context:{talent:modules.talent,treasure:modules.treasure,castle:modules.castle}};
 }finally{db.close();}
}

export function simulate({data,save,scenario}){
 const duration=scenario.duration;if(!Number.isFinite(duration)||duration<=0)throw Error('Positive simulation duration required');
 const rows=[],unavailable=[];
 const mechanics=loadMechanics();
 for(const unit of save.roster){
  const hero=data.heroes.find(h=>h.HeroId===unit.id),stats=scenario.units?.[unit.id];
  if(!hero||!stats){unavailable.push({ownerId:unit.id,reason:!hero?'hero missing from game data':'effective runtime stats not supplied',savedLevel:unit.level});continue;}
  for(const k of ['attackPower','attacksPerSecond','critRate','critMultiplier'])if(!Number.isFinite(stats[k]))throw Error(`${unit.id}: explicit ${k} required`);
  if(stats.attackPower<0||stats.attacksPerSecond<=0||stats.critRate<0||stats.critRate>1||stats.critMultiplier<1)throw Error('Invalid effective stats');
  const group=String(hero.Skill).split(',')[0];
  const skills=stats.skills||[{groupId:group,level:stats.normalSkillLevel,source:'normal'}];
  for(const spec of skills){
   const row=data.skillLevels[String(spec.groupId)]?.find(s=>s.SkillLevel===spec.level);
   if(!row||row.EffectType!=='伤害'||row.EffectType2||!/^[0-9]+(?:\.[0-9]+)?$/.test(String(row.EffectParam))){unavailable.push({ownerId:unit.id,skillId:String(spec.groupId),reason:'skill level missing or specialized mechanic requires a verified formula'});continue;}
   if(!String(hero.Skill).split(',').includes(String(spec.groupId)))throw Error('Skill does not belong to hero');
   const interval=spec.intervalSeconds??(row.Actived===0?1/stats.attacksPerSecond:row.CD/1000);
   const first=spec.firstAt??(row.Actived===0?interval:row.InitCD/1000);
   const targets=spec.targets??1,element=stats.element??hero.Element,multiplier=stats.damageMultipliers?.[element];
   if(!spec.scalarProfile&&(!Number.isFinite(multiplier)||multiplier<0)){unavailable.push({ownerId:unit.id,skillId:String(spec.groupId),reason:'explicit combined outgoing/target mitigation multiplier required'});continue;}
   if(!Number.isFinite(interval)||interval<=0||!Number.isFinite(first)||first<0||!Number.isSafeInteger(targets)||targets<1)throw Error('Invalid skill schedule');
   const hits=first>duration?0:Math.floor((duration-first)/interval+1e-9)+1;
   let perHit;
   if(spec.scalarProfile){
    const input=spec.scalarProfile;
    if(!Array.isArray(input.criticalOnlyPercentPoints))throw Error('Explicit critical-only conditional percentages required');
    if(input.element!==element)throw Error('Scalar profile element must match the skill');
    const run=(critical,conditionalPercentPoints)=>calculateVerified(mechanics,'damage.scalar-profile',[{...input,critical,conditionalPercentPoints}],scenario.buildHashes).value.damage;
    const ordinary=run(false,input.conditionalPercentPoints),critical=run(true,[...input.conditionalPercentPoints,...(input.criticalOnlyPercentPoints??[])]);
    perHit=ordinary*(1-stats.critRate)+critical*stats.critRate;
   }else perHit=stats.attackPower*Number(row.EffectParam)/100*(1+stats.critRate*(stats.critMultiplier-1))*multiplier;
   rows.push({ownerId:unit.id,source:spec.source??String(spec.groupId),skillId:String(spec.groupId),element,encounterId:scenario.encounterId??'unspecified',hits:hits*targets,damage:hits*targets*perHit,dps:hits*targets*perHit/duration,basis:{skillRowId:row.Id,coefficientPercent:Number(row.EffectParam),damageModel:spec.scalarProfile?'verified conditional scalar profile':'legacy combined multiplier assumption',scalarProfile:spec.scalarProfile,intervalSeconds:interval,targets,effectiveStats:stats}});
  }
 }
 return {model:'expected direct damage v1',duration,rows,totalDamage:rows.length?rows.reduce((n,r)=>n+r.damage,0):null,unavailable,provenance:{gameData:data.provenance,save:{file:save.file,sha256:save.sha256}},limitations:['Partial model: specialized skills, status stacks, summons, orange procs and mana scheduling require verified formulas.','Effective stats and target multipliers must be independently supplied; saved levels are not a damage formula.','Ideal scheduled outgoing damage; measured HP loss is capped by remaining HP, target availability and encounter mechanics.']};
}

export function compare(prediction,measured){
 const dimensions=['ownerId','source','element','encounterId'];
 const cellKey=r=>JSON.stringify(dimensions.map(d=>r[d]));
 const predictedCells=new Map(),measuredCells=new Map();
 for(const r of prediction.rows)predictedCells.set(cellKey(r),(predictedCells.get(cellKey(r))||0)+r.damage);
 for(const r of measured.damageBreakdown)measuredCells.set(cellKey(r),(measuredCells.get(cellKey(r))||0)+r.damage);
 const cells=[...new Set([...predictedCells.keys(),...measuredCells.keys()])].map(key=>{const p=predictedCells.get(key)??null,m=measuredCells.get(key)??null;return {...Object.fromEntries(dimensions.map((d,i)=>[d,JSON.parse(key)[i]])),predicted:p,measured:m,relativeError:p===null||!m?null:(p-m)/m};});
 return {prediction,measurement:{duration:measured.duration,totalDamage:measured.totalDamage,lostEvents:measured.lostEvents},comparableDuration:Math.abs(prediction.duration-measured.duration)<0.001,
  cells,coverage:{matchedMeasuredDamage:cells.filter(c=>c.predicted!==null).reduce((n,c)=>n+(c.measured||0),0),totalMeasuredDamage:measured.totalDamage,scope:'partial direct-damage model; aggregate differences include unmodeled mechanics'},
  byDimension:Object.fromEntries(dimensions.map(d=>{
   const p=new Map(),m=new Map();for(const r of prediction.rows)p.set(r[d],(p.get(r[d])||0)+r.damage);for(const r of measured.damageBreakdown)m.set(r[d],(m.get(r[d])||0)+r.damage);
   return [d,[...new Set([...p.keys(),...m.keys()])].map(key=>{const predicted=p.get(key)??null,actual=m.get(key)??null;return {key,predicted,measured:actual,predictedDps:predicted===null?null:predicted/prediction.duration,measuredDps:actual===null||!measured.duration?null:actual/measured.duration,relativeError:predicted===null||!actual?null:(predicted-actual)/actual};})];
  }))};
}
