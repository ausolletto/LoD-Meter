const sourceLabels={normal:'Basic attacks',summon:'Summons',direct:'Direct damage (skill unverified)',unknown:'Unclassified source','武器技能':'Weapon skill'};
const elementLabels={'冰':'Ice','火':'Fire','雷':'Lightning','毒':'Poison','物理':'Physical','真实':'True damage',unknown:'Unknown element'};
export const sourceLabel=source=>sourceLabels[source]||(/^\?+$/.test(source)?'Unclassified source (recorded label lost)':source);

export function damageReports(units,rows,totalDamage,duration){
 const perSecond=n=>duration>0?n/duration:0;
 return units.map(unit=>{
  const selected=rows.filter(r=>r.ownerId===unit.id);
  function group(field){
   const map=new Map();
   for(const r of selected){const key=r[field];if(!map.has(key))map.set(key,{key,label:field==='source'?sourceLabel(key):(elementLabels[key]||key),damage:0,hits:0,critHits:0,critKnownHits:0});const item=map.get(key);for(const k of ['damage','hits','critHits','critKnownHits'])item[k]+=r[k]||0;}
   return [...map.values()].map(r=>({...r,unitShare:unit.damage?r.damage/unit.damage:null,sessionShare:totalDamage?r.damage/totalDamage:null,dps:perSecond(r.damage),averageHit:r.hits?r.damage/r.hits:null,critRate:r.critKnownHits?r.critHits/r.critKnownHits:null})).sort((a,b)=>b.damage-a.damage);
  }
  return {...unit,damageShare:totalDamage?unit.damage/totalDamage:null,averageHit:unit.hits?unit.damage/unit.hits:null,sources:group('source'),elements:group('element')};
 });
}

export function procReports(procs,duration){
 const total=procs.reduce((n,p)=>n+p.activations,0),groups=new Map();
 for(const p of procs){
  if(!groups.has(p.proc))groups.set(p.proc,{effect:p.proc,checks:0,damageCalls:0,units:[],landingRate:null});
  const group=groups.get(p.proc);group.checks+=p.attempts;group.damageCalls+=p.activations;
  group.units.push({ownerId:p.ownerId,checks:p.attempts,damageCalls:p.activations,callsPerMinute:duration>0?p.activations*60/duration:null,landingRate:null});
 }
 return [...groups.values()].map(g=>({...g,callsPerMinute:duration>0?g.damageCalls*60/duration:null,shareOfDamageCalls:total?g.damageCalls/total:null,units:g.units.sort((a,b)=>b.damageCalls-a.damageCalls)})).sort((a,b)=>b.damageCalls-a.damageCalls||b.checks-a.checks);
}

export function controlReports(observations,duration){
 const groups=new Map();
 for(const row of observations){
  if(!groups.has(row.effect))groups.set(row.effect,{effect:row.effect,attempts:0,landed:0,immune:0,failed:0,unknown:0,units:[]});
  const group=groups.get(row.effect);for(const k of ['attempts','landed','immune','failed','unknown'])group[k]+=row[k];group.units.push({...row});
 }
 const total=[...groups.values()].reduce((n,g)=>n+g.attempts,0);
 const finish=r=>({...r,attemptsPerMinute:duration>0?r.attempts*60/duration:null,landingRate:r.attempts>0&&r.unknown===0?r.landed/r.attempts:null,immunityRate:r.attempts>0&&r.unknown===0?r.immune/r.attempts:null});
 return [...groups.values()].map(g=>({...finish(g),shareOfAttempts:total?g.attempts/total:null,units:g.units.map(finish).sort((a,b)=>b.attempts-a.attempts)})).sort((a,b)=>b.attempts-a.attempts);
}
