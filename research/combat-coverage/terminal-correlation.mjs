// OFFLINE PROTOTYPE ONLY. No Frida dependency, attach API, or production import.
// A future approved revision may feed this from the ALREADY EXISTING HP callback.
import {canonical} from '../../event-identity.mjs';
import {hitRoutes} from '../../telemetry.mjs';
export class TerminalCorrelation {
 constructor({sessionId,enabled=false,maxScopes=2048}={}){this.sessionId=sessionId;this.enabled=enabled;this.maxScopes=maxScopes;this.open=new Map();this.done=new Map();this.closed=false;}
 begin(e){
  if(!this.enabled||this.closed)return false;
  if(this.open.size+this.done.size>=this.maxScopes)throw Error('Offline evidence limit');
  if(e.sessionId!==this.sessionId||!e.scopeId||!e.enemyLifeId||!Number.isInteger(e.threadId)||typeof e.critical!=='boolean'||e.contract!=='ProcessIncomingDamageHit.isCritical' || !hitRoutes.includes(e.route))throw Error('Incomplete terminal evidence');
  if(this.open.has(e.scopeId)||this.done.has(e.scopeId))throw Error('Repeated scope');
  this.open.set(e.scopeId,structuredClone(e));return true;
 }
 complete(scopeId,hit){
  if(!this.enabled||this.closed)return null;
  const prior=this.done.get(scopeId);if(prior){if(prior.signature!==canonical(hit))throw Error('Conflicting terminal delivery');return structuredClone(prior.result);}
  const f=this.open.get(scopeId);if(!f)throw Error('Missing HP scope');
  if(hit.sessionId!==this.sessionId||hit.enemyLifeId!==f.enemyLifeId||hit.ownerId!==f.ownerId||hit.threadId!==f.threadId||hit.hpScopeId!==scopeId||hit.actual!==true||hit.allocations||hit.mechanicAllocations||!hit.id||!Number.isFinite(hit.t)||hit.t<0||!Number.isFinite(hit.amount)||hit.amount<0)throw Error('HP terminal mismatch');
  const result=hit.amount===0?null:{kind:'crit_observation',id:hit.id+':terminal-crit',sessionId:this.sessionId,t:hit.t,hitTime:hit.t,hitId:hit.id,attackId:scopeId,enemyLifeId:hit.enemyLifeId,route:f.route,ownerId:f.ownerId,crit:f.critical,verified:true,basis:'OFFLINE PROTOTYPE: exact HP entry scope, direct isCrit parameter; requires separate approved native capture validation'};
  this.open.delete(scopeId);this.done.set(scopeId,{signature:canonical(hit),result});return structuredClone(result);
 }
 stop(){const incomplete=this.open.size;this.open.clear();this.closed=true;return {incompleteScopes:incomplete};}
}
export function lethalMappingReason({pointerPresent,isHero,resolvedId,conflicting=false}){
 if(conflicting)return 'conflicting-native-owner-evidence';
 if(pointerPresent===false)return 'null-native-lethal-attacker';
 if(pointerPresent!==true)return 'lethal-pointer-not-observed';
 if(isHero===false)return 'non-hero-native-attacker';
 if(isHero!==true)return 'native-attacker-class-unverified';
 return typeof resolvedId==='string'&&/^\d+$/.test(resolvedId)?'resolved-native-hero':'hero-id-unresolved';
}
