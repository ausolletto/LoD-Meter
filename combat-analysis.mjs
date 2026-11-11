// Reporting sidecar only: accepted combat accounting remains in Meter.
import fs from 'node:fs';
import {CombatCoverage} from './combat-coverage.mjs';
const names=JSON.parse(fs.readFileSync(new URL('./unit-names.json',import.meta.url)));
export const heroName=id=>names[id]||String(id||'Unknown');
const hero=id=>typeof id==='string'&&/^\d+$/.test(id);
const order=(a,b)=>a.t-b.t||a.order-b.order;
export class CombatAnalysis {
 constructor({historyLimit=20000}={}){this.coverage=new CombatCoverage();this.historyLimit=historyLimit;this.kills=[];this.lastKill=null;this.observed=new Set();this.killCount=0;this.order=0;}
 accept(e){
  this.coverage.accept(e);
  if(['damage','death','proc','recovery'].includes(e.kind)){
   if(hero(e.ownerId)&&(e.kind!=='death'||e.creditConfirmed===true))this.observed.add(e.ownerId);
   if(e.kind==='damage')for(const a of e.allocations||[])if(hero(a.ownerId))this.observed.add(a.ownerId);
  }
  if(e.kind!=='death')return;
  const owner=e.creditConfirmed===true&&hero(e.ownerId)?e.ownerId:null;
  const row={kind:'kill',id:e.id??null,sessionId:e.sessionId??null,t:e.t,order:this.order++,ownerId:owner,name:owner?heroName(owner):'Unknown',enemyLifeId:e.enemyLifeId,creditConfirmed:owner!==null,basis:owner?(e.creditBasis||'Recorded creditConfirmed flag; detailed native basis absent'):'No confirmed kill owner',source:e.sourceVerified===true?(e.skillId||e.source||null):null,sourceVerified:e.sourceVerified===true,unknownReason:owner?null:e.creditBasis?.includes('_lethalDamageAttacker')?'lethal-attacker-unresolved':'no-confirmed-native-kill-owner',rewardOwnership:'Not established by kill credit'};
  this.killCount++;this.kills.push(row);if(this.kills.length>this.historyLimit){this.kills.sort(order);this.kills.splice(0,this.kills.length-this.historyLimit);}
  if(!this.lastKill||order(this.lastKill,row)<0)this.lastKill=row;
 }
 snapshot(s,telemetry,first,last){
  const known=new Map(),critHistory=[];let pending=0;
  for(const obs of telemetry.observations.values()){
   const hit=telemetry.hits.get(obs.hitId);if(!hit){pending++;continue;}
   const id=hit.ownerId||'unattributed';const row=known.get(id)||{knownHits:0,criticalHits:0,criticalDamage:0};row.knownHits++;if(obs.crit){row.criticalHits++;row.criticalDamage+=hit.amount;}known.set(id,row);
   critHistory.push({kind:'crit',id:obs.id,sessionId:obs.sessionId,t:obs.hitTime,observedAt:obs.t,order:critHistory.length,ownerId:hit.ownerId??null,name:hit.ownerId?heroName(hit.ownerId):'Unknown',enemyLifeId:hit.enemyLifeId,attackId:hit.attackId,hitId:hit.hitId,critical:obs.crit,damage:hit.amount,route:obs.route,basis:obs.basis,source:hit.sourceVerified===true?(hit.skillId||hit.source||null):null,sourceVerified:hit.sourceVerified===true});
  }
  critHistory.sort(order);
  const rows=s.units.map(u=>{const k=known.get(u.id)||{knownHits:0,criticalHits:0,criticalDamage:0};return {id:u.id,name:u.id==='unattributed'?'Unknown attribution':heroName(u.id),damage:u.damage,dps:u.dps,damageShare:u.damageShare,kills:u.kills,killsPerMinute:u.kills!==null&&s.duration>0?u.kills*60/s.duration:null,observedHits:u.hits,...k,noncriticalHits:k.knownHits-k.criticalHits,naHits:0,unknownHits:Math.max(0,u.hits-k.knownHits),knownHitCritRate:k.knownHits?k.criticalHits/k.knownHits:null,coveragePercent:u.hits?k.knownHits/u.hits:null,completeCritRate:null,coverageStatus:k.knownHits?'partial':'unavailable',deployment:'observed, slot unknown'};});
  return {schemaVersion:2,coverage:this.coverage.snapshot(telemetry,this.kills),firstEventTime:first,lastEventTime:last,clock:'recorded monotonic seconds; not a wall-clock timestamp',observedHeroIds:[...this.observed].sort(),lastKill:this.lastKill,rows,pendingCritObservations:pending,critMeaning:'Verified crit_observation joined to accepted HP-loss event. Critical damage is HP loss, not extra critical bonus. Legacy crit flags are not upgraded to verified sidecar evidence.',history:{limitPerKind:this.historyLimit,kills:this.kills.slice().sort(order),criticalObservations:critHistory.slice(-this.historyLimit),totalKills:this.killCount,totalCriticalObservations:critHistory.length,omittedKills:Math.max(0,this.killCount-this.kills.length),omittedCriticalObservations:Math.max(0,critHistory.length-this.historyLimit)},presetMatch:{status:'unavailable',reason:'Import a save reference to compare recorded hero IDs.',candidates:[]},finalObservationInterval:'unknown'};
 }
}
export function matchPresets(observedIds,reference){
 const observed=[...new Set(observedIds.filter(hero))];
 const candidates=reference.presets.map(p=>{const ids=[...new Set(p.units.map(u=>u.id))],matched=observed.filter(id=>ids.includes(id)),unmatchedObserved=observed.filter(id=>!ids.includes(id));return {preset:p.number,name:p.name,matched,unmatchedObserved,savedButUnobserved:ids.filter(id=>!observed.includes(id)),observedIdAgreement:observed.length?matched.length/observed.length:null,savedRosterObserved:ids.length?matched.length/ids.length:null};}).sort((a,b)=>a.unmatchedObserved.length-b.unmatchedObserved.length||b.matched.length-a.matched.length||a.preset-b.preset);
 const best=candidates[0],tied=best?candidates.filter(c=>c.unmatchedObserved.length===best.unmatchedObserved.length&&c.matched.length===best.matched.length):[];
 const likely=observed.length>=3&&best?.unmatchedObserved.length===0&&tied.length===1;
 return {status:!observed.length?'unavailable':likely?'likely':tied.length>1?'ambiguous':'partial',confidence:likely?'High roster agreement; historical loadout unverified':observed.length?'Insufficient or conflicting roster evidence':'No observed hero IDs',likelyPreset:likely?best.preset:null,ambiguousPresets:tied.length>1?tied.map(c=>c.preset):[],candidates,saveSha256:reference.source.sha256,saveModifiedUtc:reference.source.modifiedUtc,historicalEquipmentConfirmed:false,reason:'Matching uses observed hero IDs, not positions or equipment. Silent units are not disproven. A later save cannot verify the earlier loadout. Ratios are agreement scores, not statistical probabilities.'};
}
export function applyReference(snapshot,reference){
 const c=snapshot.combat;if(!c)return snapshot;c.presetMatch=matchPresets(c.observedHeroIds,reference);
 const p=reference.presets.find(p=>p.number===c.presetMatch.likelyPreset);
 if(p)for(const u of p.units){let row=c.rows.find(r=>r.id===u.id);if(!row){row={id:u.id,name:u.name,damage:null,dps:null,damageShare:null,kills:null,killsPerMinute:null,observedHits:0,knownHits:0,criticalHits:0,noncriticalHits:0,naHits:0,unknownHits:0,criticalDamage:0,knownHitCritRate:null,coveragePercent:null,completeCritRate:null,coverageStatus:'unavailable'};c.rows.push(row);}row.referenceSlot=u.slot;row.deployment='in likely saved roster; historical deployment unverified';}
 return snapshot;
}
export function finalizeCombat(snapshot){
 const c=snapshot.combat;if(!c)return snapshot;
 const complete=snapshot.capture?.complete===true&&snapshot.quality.complete===true&&snapshot.lostEvents===0;
 c.finalObservationInterval=complete?'covered through recorded session end':snapshot.capture?.complete===false||snapshot.lostEvents>0?'incomplete':'unknown; no complete session manifest';
 c.captureStatus=snapshot.capture?.status??'historical / no manifest';
 for(const row of c.rows){const all=row.observedHits>0&&row.knownHits===row.observedHits&&c.pendingCritObservations===0&&snapshot.lostEvents===0;row.coverageStatus=!row.knownHits?'unavailable':all&&complete?'complete for recorded hits':'partial';row.completeCritRate=all&&complete?row.knownHitCritRate:null;}
 return snapshot;
}
