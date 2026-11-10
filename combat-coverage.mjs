// Reporting only. Route context never proves a critical flag or lethal ownership.
import {damageParts} from './engine-base.mjs';
const routes=new Set(['normal','bonus','skill','summon','dot','proc','unknown']);
const procSources=new Set(['lightning-chain','感电·闪电链','武器技能','High Voltage Field','Chain Thunder check','Rapid Fire','Automaton Core','Earthshatter','Fortress Strike','Ice Explosion','Frost Nova','Dart','Meteor','Overcharged Core chain','Lightning chain','lightning-barrier-reflect']);
const skillSources=new Set(['captain-fixed-skill','absolute-zero-execute','turret-impact']);
export function unknownKillReason(e){const d=e.killDiagnostic;return d?.contract==='combat-terminal-v1'&&d.verified===true&&d.sessionId===e.sessionId&&d.enemyLifeId===e.enemyLifeId&&['null-native-lethal-attacker','non-hero-native-attacker','native-attacker-class-unverified','hero-id-unresolved','lethal-pointer-not-observed','conflicting-native-owner-evidence','mapped-source-without-confirmed-kill-credit'].includes(d.reason)?d.reason:e.creditBasis?.includes('_lethalDamageAttacker')?'lethal-attacker-unresolved':'no-confirmed-native-kill-owner';}
export function damageRoute(e){
 if(routes.has(e.hitRoute)&&e.hitId&&e.attackId)return {route:e.hitRoute,basis:'Recorded correlated hit route'};
 if(e.source==='normal'||e.source==='summon')return {route:e.source,basis:'Recorded native synchronous route context'};
 if(['100007','100008'].includes(e.source))return {route:'dot',basis:'Recorded ElementDebuffDamageRuntime status label'};
 if(procSources.has(e.source))return {route:'proc',basis:'Recorded weapon/equipment synchronous damage scope'};
 if(skillSources.has(e.source))return {route:'skill',basis:'Recorded skill-specific synchronous damage scope'};
 return {route:'unknown',basis:e.source==='direct'?'Direct damage does not identify skill, bonus or proc origin':'No supported route provenance'};
}
export function critGap(e){
 if(e.allocations||e.mechanicAllocations)return 'split-or-mechanic-damage-no-individual-flag';
 if(e.nativeCrit?.hpEntries>1)return 'nested-hp-entries-ambiguous';
 if(e.nativeCrit?.supported===false)return e.nativeCrit.caller&&e.nativeCrit.caller!=='0x54174e'?'unsupported-commit-caller':'prepared-target-or-owner-not-proven';
 if(e.hitId||e.nativeCrit?.supported)return 'missing-verified-observation';
 return 'no-correlated-critical-flag';
}
const fresh=()=>({observedHits:0,knownHits:0,criticalHits:0,noncriticalHits:0,naHits:0,unknownHits:0,damage:0,criticalDamage:0,reasons:{}});
const inc=(o,k,n=1)=>{o[k]=(o[k]||0)+n;};
function add(row,e,amount){row.observedHits++;row.unknownHits++;row.damage+=amount;inc(row.reasons,critGap(e));}
function resolve(row,e,obs){row.knownHits++;row.unknownHits--;row[obs.crit?'criticalHits':'noncriticalHits']++;if(obs.crit)row.criticalDamage+=e.amount;inc(row.reasons,critGap(e),-1);}
function finish(r){return {...r,reasons:Object.fromEntries(Object.entries(r.reasons).filter(([,n])=>n>0).sort()),knownHitCritRate:r.knownHits?r.criticalHits/r.knownHits:null,coveragePercent:r.observedHits?r.knownHits/r.observedHits:null,classifiedPercent:r.observedHits?(r.knownHits+r.naHits)/r.observedHits:null};}
const key=(...parts)=>JSON.stringify(parts);
export class CombatCoverage {
 constructor({lifetimeLimit=40000}={}){this.total=fresh();this.routes=new Map([...routes].map(route=>[route,{route,...fresh()}]));this.sources=new Map();this.lifetimes=new Map();this.lifetimeLimit=lifetimeLimit;this.evictedLifetimes=0;this.knownKills=0;this.unknownKills=0;this.killReasons={};}
 accept(e){
  if(e.kind==='death'){if(e.creditConfirmed===true&&typeof e.ownerId==='string'&&/^\d+$/.test(e.ownerId))this.knownKills++;else{this.unknownKills++;inc(this.killReasons,unknownKillReason(e));}return;}
  if(e.kind!=='damage')return;
  const route=damageRoute(e);add(this.total,e,e.amount);
  if(!this.routes.has(route.route))this.routes.set(route.route,{route:route.route,...fresh()});add(this.routes.get(route.route),e,e.amount);
  for(const p of damageParts(e)){const ownerId=p.ownerId||'unattributed',k=key(ownerId,route.route,e.source||'unknown');if(!this.sources.has(k))this.sources.set(k,{ownerId,route:route.route,source:e.source||'unknown',routeBasis:route.basis,...fresh()});add(this.sources.get(k),e,p.amount);}
  if(!e.enemyLifeId)return;
  const k=key(e.sessionId??null,e.enemyLifeId);let life=this.lifetimes.get(k);
  if(!life){life={hits:0,ownerIds:new Set(),conflictingOwnerIds:new Set(),routes:{},attributionReasons:{},firstTime:e.t,lastTime:e.t};this.lifetimes.set(k,life);if(this.lifetimes.size>this.lifetimeLimit){this.lifetimes.delete(this.lifetimes.keys().next().value);this.evictedLifetimes++;}}
  for(const id of e.ownerCandidates||[])life.conflictingOwnerIds.add(id);
  life.hits++;life.firstTime=Math.min(life.firstTime,e.t);life.lastTime=Math.max(life.lastTime,e.t);inc(life.routes,route.route);
  if(e.ownerId)life.ownerIds.add(e.ownerId);for(const a of e.allocations||[])if(a.ownerId)life.ownerIds.add(a.ownerId);
  if(e.attributionReason)inc(life.attributionReasons,e.attributionReason);
 }
 snapshot(telemetry,kills){
  const copy=r=>({...r,reasons:{...r.reasons}}),total=copy(this.total),byRoute=new Map([...this.routes].map(([k,r])=>[k,copy(r)])),sources=new Map([...this.sources].map(([k,r])=>[k,copy(r)]));
  for(const obs of telemetry.observations.values()){const hit=telemetry.hits.get(obs.hitId);if(!hit)continue;const route=damageRoute(hit).route;resolve(total,hit,obs);resolve(byRoute.get(route),hit,obs);resolve(sources.get(key(hit.ownerId||'unattributed',route,hit.source||'unknown')),hit,obs);}
  const unknownDeaths=kills.filter(k=>!k.creditConfirmed).map(k=>{const l=this.lifetimes.get(key(k.sessionId,k.enemyLifeId));return {id:k.id,sessionId:k.sessionId,enemyLifeId:k.enemyLifeId,t:k.t,reason:k.unknownReason,contextStatus:l?(this.evictedLifetimes?'recorded same-lifetime subset; context eviction occurred':'recorded same-lifetime context; not lethal evidence'):'unavailable or evicted',hits:l?.hits??null,ownerIds:l?[...l.ownerIds].sort():[],conflictingOwnerIds:l?[...l.conflictingOwnerIds].sort():[],attackerContext:!l?'unavailable':l.ownerIds.size===0?'no-resolved-attacker-in-recorded-lifetime':l.ownerIds.size===1?'one-contextual-attacker-not-lethal-proof':'multiple-contextual-attackers',routes:l?{...l.routes}:{},attributionReasons:l?{...l.attributionReasons}:{},firstTime:l?.firstTime??null,lastTime:l?.lastTime??null,ownershipRecovered:false};});
  return {denominator:'distinct accepted HP-loss events; per-hero source rows count allocated damage contributions',total:finish(total),routes:[...byRoute.values()].map(finish).sort((a,b)=>a.route.localeCompare(b.route)),sources:[...sources.values()].map(finish).sort((a,b)=>b.damage-a.damage||a.ownerId.localeCompare(b.ownerId)||a.source.localeCompare(b.source)),naCoverage:'Unavailable: no build-matched per-hit non-crittable contract is established. Unsupported is unknown, not N/A.',killOwnership:{confirmed:this.knownKills,unknown:this.unknownKills,coverage:this.knownKills+this.unknownKills?this.knownKills/(this.knownKills+this.unknownKills):null,reasons:{...this.killReasons},unknownDeaths,omittedUnknownDeaths:Math.max(0,this.unknownKills-unknownDeaths.length),evictedLifetimeContexts:this.evictedLifetimes,contextMeaning:'All recorded damage sharing session and enemy lifetime, including buffered delivery. Context can include later timestamps and does not identify the lethal hit. Null pointer, non-Hero source and missing ID cannot be distinguished in legacy deaths.',recovered:0}};
 }
}
