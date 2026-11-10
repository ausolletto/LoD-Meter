// Sidecar evidence annotates accepted events; it never creates damage or currency.
import {canonical} from './event-identity.mjs';
import {int64,add,sum,rate} from './money.mjs';
export const telemetryKinds=['crit_observation','gold_attribution','gold_modifier','telemetry_coverage'];
export const hitRoutes=['normal','bonus','dot','summon','skill','proc','unknown'];
export const goldSources=['kill','basic_attack','mining','demon_tower','other','unknown'];
const text=v=>typeof v==='string'&&v.trim().length>0&&v.length<=512;
const evidence=e=>e.verified===true&&text(e.basis);
export function relevant(e){return telemetryKinds.includes(e.kind)||e.kind==='damage'&&e.hitId!==undefined||e.kind==='reward'&&e.resource==='gold'&&e.awardId!==undefined;}
export function validateTelemetry(e){
 if(e.kind==='damage'&&e.hitId!==undefined){
  if(!text(e.hitId)||!text(e.attackId)||!text(e.sessionId)||!text(e.enemyLifeId)||!hitRoutes.includes(e.hitRoute)||!text(e.id))throw Error('Hit identity requires session, attack, route and enemy lifetime');
 }
 if(!telemetryKinds.includes(e.kind))return;
 if(!text(e.id)||!text(e.sessionId)||!evidence(e))throw Error('Telemetry requires session, ID and verified evidence');
 if(e.kind==='crit_observation'){
  if(!text(e.hitId)||!text(e.attackId)||!text(e.enemyLifeId)||!hitRoutes.includes(e.route)||typeof e.crit!=='boolean'||!Number.isFinite(e.hitTime)||e.hitTime<0||e.hitTime>e.t||e.ownerId!==null&&!text(e.ownerId))throw Error('Invalid critical-hit observation');
 }
 if(e.kind==='gold_attribution'){
  if(!text(e.awardId)||!Array.isArray(e.parts)||!e.parts.length||e.parts.length>64)throw Error('Invalid Gold attribution');
  for(const p of e.parts){
   if(!goldSources.includes(p.source)||int64(p.amount)<0n||!evidence(p)||p.ownerId!==null&&!text(p.ownerId))throw Error('Invalid Gold partition');
   if(p.ownerId!==null&&(p.rewardOwnerVerified!==true||!text(p.ownerBasis)))throw Error('Reward ownership requires independent native evidence');
   if(['kill','basic_attack'].includes(p.source)&&(!text(p.triggerId)||p.triggerVerified!==true))throw Error('Gold source requires credited trigger evidence');
   if(p.generatedAt!==undefined&&(!Number.isFinite(p.generatedAt)||p.generatedAt<0||p.generatedAt>e.t))throw Error('Invalid reward generation time');
  }
 }
 if(e.kind==='gold_modifier'){
  if(!['global_gold_percent','kill_gold_percent','basic_attack_flat','reward_multiplier'].includes(e.modifier)||!['global','owner'].includes(e.scope)||!text(e.value)||! /^-?\d+(\.\d+)?$/.test(e.value)||e.scope==='owner'&&!text(e.ownerId))throw Error('Invalid Gold modifier context');
 }
 if(e.kind==='telemetry_coverage'){
  if(!['gold:all_income',...goldSources.filter(x=>x!=='unknown').map(x=>'gold:'+x)].includes(e.metric)||!Number.isFinite(e.from)||e.from<0||!Number.isFinite(e.through)||e.through<e.from||e.through>e.t||typeof e.available!=='boolean')throw Error('Invalid telemetry coverage interval');
 }
}
const overlay=base=>{const own=new Map();return {get:k=>own.has(k)?own.get(k):base.get(k),has:k=>own.has(k)||base.has(k),set:(k,v)=>own.set(k,v)};};
export class Telemetry {
 constructor(){this.hits=new Map();this.observations=new Map();this.awards=new Map();this.partitions=new Map();this.ids=new Map();this.heroes=new Map();this.coverage=[];this.modifiers=new Map();this.loss=false;this.sessionId=null;this.legacyGold='0';this.legacyGoldCount=0;}
 // A batch preview holds only changed records. Historical million-event replays
 // do not retain another copy of their damage stream.
 preview(){const p=Object.create(Telemetry.prototype);Object.assign(p,this);for(const key of ['hits','observations','awards','partitions','ids','heroes','modifiers'])p[key]=overlay(this[key]);p.coverage=[];return p;}
 check(e){const p=this.preview();return p.ingest(e);}
 bindSession(e){if(e.sessionId){if(this.sessionId&&this.sessionId!==e.sessionId)throw Error('Telemetry session changed');this.sessionId=e.sessionId;}}
 joinHit(hit,obs){
  if(!hit||!obs)return;
  if(hit.sessionId!==obs.sessionId||hit.attackId!==obs.attackId||hit.enemyLifeId!==obs.enemyLifeId||hit.hitRoute!==obs.route||hit.t!==obs.hitTime||(hit.ownerId??null)!==obs.ownerId||typeof hit.crit==='boolean'&&hit.crit!==obs.crit)throw Error('Critical-hit provenance mismatch');
  if(hit.allocations||hit.mechanicAllocations)throw Error('Split damage does not establish per-owner critical hits');
 }
 joinAward(award,partition){
  if(!award||!partition)return;
  if(award.sessionId!==partition.sessionId||award.actual!==true||typeof award.amount!=='string')throw Error('Gold attribution requires an exact committed transaction');
  if(BigInt(sum(partition.parts.map(p=>p.amount)))>int64(award.amount))throw Error('Gold partitions exceed accepted award');
  if(partition.parts.some(p=>p.generatedAt!==undefined&&p.generatedAt>award.t))throw Error('Generation time follows commit');
 }
 ingest(e){
  validateTelemetry(e);if(relevant(e))this.bindSession(e);
  if(telemetryKinds.includes(e.kind)){
   const old=this.ids.get(e.id),signature=canonical(e);if(old!==undefined){if(old!==signature)throw Error('Conflicting telemetry event ID');return false;}
   if(e.kind==='crit_observation'){
    const oldObs=this.observations.get(e.hitId);if(oldObs&&canonical({...oldObs,id:null,t:null})!==canonical({...e,id:null,t:null}))throw Error('Conflicting critical-hit observation');
    this.joinHit(this.hits.get(e.hitId),e);if(!oldObs)this.observations.set(e.hitId,structuredClone(e));
   }
   if(e.kind==='gold_attribution'){
    const oldPart=this.partitions.get(e.awardId);if(oldPart&&canonical({...oldPart,id:null,t:null})!==canonical({...e,id:null,t:null}))throw Error('Conflicting Gold attribution');
    this.joinAward(this.awards.get(e.awardId),e);if(!oldPart)this.partitions.set(e.awardId,structuredClone(e));
   }
   if(e.kind==='gold_modifier'){const key=JSON.stringify([e.modifier,e.scope,e.ownerId??null]);if((this.modifiers.get(key)?.t??-Infinity)<=e.t)this.modifiers.set(key,structuredClone(e));}
   if(e.kind==='telemetry_coverage')this.coverage.push(structuredClone(e));
   this.ids.set(e.id,signature);return true;
  }
  if(e.kind==='damage'){
   if(e.hitId!==undefined){if(this.hits.has(e.hitId)){if(canonical(this.hits.get(e.hitId))===canonical(e))return false;throw Error('Repeated hit identity would double-count damage');}this.joinHit(e,this.observations.get(e.hitId));this.hits.set(e.hitId,structuredClone(e));}
   const owner=e.ownerId||'unattributed',row={...(this.heroes.get(owner)||{ownerId:owner,hits:0,legacyKnown:0,legacyCrit:0,legacyCritDamage:0})};row.hits++;
   if(typeof e.crit==='boolean'&&!e.allocations&&!e.mechanicAllocations){row.legacyKnown++;if(e.crit){row.legacyCrit++;row.legacyCritDamage+=e.amount;}}
   this.heroes.set(owner,row);
  }
  if(e.kind==='reward'&&e.resource==='gold'&&e.awardId){
   const old=this.awards.get(e.awardId);
   if(old){if(canonical({...old,id:null,t:null})!==canonical({...e,id:null,t:null}))throw Error('Conflicting accepted Gold transaction');return false;}
   this.joinAward(e,this.partitions.get(e.awardId));this.awards.set(e.awardId,structuredClone(e));
  }
  if(e.kind==='reward'&&e.resource==='gold'&&!e.awardId){this.legacyGold=add(this.legacyGold,e.amount);this.legacyGoldCount++;}
  if(e.kind==='loss'&&e.count>0)this.loss=true;
  return true;
 }
 snapshot(start,end,duration){
  const heroes=new Map([...this.heroes].map(([id,r])=>[id,{ownerId:id,hits:r.hits,knownHits:r.legacyKnown,critHits:r.legacyCrit,critDamage:r.legacyCritDamage,correlatedHits:0}]));let pendingCrit=0;
  for(const [key,obs] of this.observations){const hit=this.hits.get(key);if(!hit){pendingCrit++;continue;}const r=heroes.get(hit.ownerId||'unattributed');r.correlatedHits++;if(typeof hit.crit!=='boolean'){r.knownHits++;if(obs.crit){r.critHits++;r.critDamage+=hit.amount;}}}
  const critRows=[...heroes.values()].map(r=>({...r,unknownHits:r.hits-r.knownHits,knownHitRate:r.knownHits?r.critHits/r.knownHits:null,critRate:!this.loss&&r.hits&&r.knownHits===r.hits?r.critHits/r.knownHits:null,coverage:!r.knownHits?'unavailable':!this.loss&&r.knownHits===r.hits?'complete':'partial'}));
  if(pendingCrit)for(const r of critRows){r.critRate=null;if(r.coverage==='complete')r.coverage='partial';}
  const covered=metric=>{
   if(this.loss||start===null||end===null||end<=start)return false;
   const rows=this.coverage.filter(c=>c.metric===metric&&c.through>=start&&c.from<=end);
   if(rows.some(c=>!c.available))return false;let cursor=start;
   for(const c of rows.sort((a,b)=>a.from-b.from)){if(c.from>cursor)return false;cursor=Math.max(cursor,c.through);}return cursor>=end;
  };
  const sourceTotals=new Map(goldSources.map(s=>[s,s==='unknown'?this.legacyGold:'0'])),ownerTotals=new Map();let total=this.legacyGold,pendingGold=0,exact=this.legacyGoldCount===0;
  if(this.legacyGoldCount)ownerTotals.set(JSON.stringify([null,'unknown']),this.legacyGold);
  for(const [key,a] of this.awards){total=add(total,a.amount);if(typeof a.amount!=='string'||a.actual!==true)exact=false;const p=this.partitions.get(key);let assigned='0';
   for(const part of p?.parts||[]){assigned=add(assigned,part.amount);sourceTotals.set(part.source,add(sourceTotals.get(part.source),part.amount));const k=JSON.stringify([part.ownerId,part.source]);ownerTotals.set(k,add(ownerTotals.get(k)||'0',part.amount));}
   const remaining=add(a.amount,'-'+assigned);sourceTotals.set('unknown',add(sourceTotals.get('unknown'),remaining));if(remaining!=='0'){const k=JSON.stringify([null,'unknown']);ownerTotals.set(k,add(ownerTotals.get(k)||'0',remaining));}
  }
  for(const key of this.partitions.keys())if(!this.awards.has(key))pendingGold++;
  const complete=exact&&pendingGold===0&&covered('gold:all_income');
  const measured=(amount,available)=>({observedExact:available||this.awards.size||this.legacyGoldCount?amount:null,complete:available,totalExact:available?amount:null,perMinute:available?rate(amount,duration):null,perHour:available?rate(amount,duration,3600):null});
  return {nativeObservers:'disabled; approval and live validation required',crit:{rows:critRows,pendingObservations:pendingCrit,knownHits:critRows.reduce((n,r)=>n+r.knownHits,0),hits:critRows.reduce((n,r)=>n+r.hits,0),damageMeaning:'HP loss from critical hits, not incremental critical bonus damage'},gold:{...measured(total,complete),pendingAttributions:pendingGold,sources:goldSources.map(source=>({source,...measured(sourceTotals.get(source),complete&&pendingGold===0&&sourceTotals.get('unknown')==='0'&&covered('gold:'+source))})),heroes:[...ownerTotals].map(([key,amount])=>{const [ownerId,source]=JSON.parse(key);return {ownerId,source,observedExact:amount,coverage:'verified observed contribution; owner totals may be incomplete'};}),modifiers:[...this.modifiers.values()].map(({id,t,modifier,scope,ownerId,value,basis})=>({id,t,modifier,scope,ownerId,value,basis})),clock:'active capture seconds; rewards counted at commit, never pending generation'}};
 }
}

export function invalidateTelemetry(snapshot){
 const t=snapshot.telemetry;if(!t)return;
 for(const r of [t.gold,...t.gold.sources]){r.complete=false;r.totalExact=null;r.perMinute=null;r.perHour=null;}
 for(const r of t.crit.rows){if(r.coverage==='complete')r.coverage='partial';r.critRate=null;}
}
