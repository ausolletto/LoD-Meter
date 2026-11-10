// Pure validation of evidence emitted by the explicit research bundle.
import {canonical} from '../../event-identity.mjs';
import {damageRoute} from '../../combat-coverage.mjs';
import {TerminalCorrelation,lethalMappingReason} from './terminal-correlation.mjs';
const CONTRACT='combat-terminal-v1';
const ownerValid=o=>o&&typeof o.pointerPresent==='boolean'&&typeof o.pointer==='string'&&/^0x[0-9a-f]+$/i.test(o.pointer)&&o.pointerPresent===(BigInt(o.pointer)!==0n)&&['null-pointer','non-hero','resolved','invalid-id','missing-id','mapping-failed'].includes(o.status);
const ownerProven=(o,id)=>ownerValid(o)&&(id===null?o.pointerPresent===false&&o.status==='null-pointer':o.pointerPresent===true&&o.isHero===true&&o.status==='resolved'&&o.resolvedId===id&&/^\d+$/.test(id));
export class ResearchAdapter {
 constructor(sessionId,{maxEvents=150000,maxBatch=2000,maxTerminalScopes=50000}={}){this.sessionId=sessionId;this.maxEvents=maxEvents;this.maxBatch=maxBatch;this.maxTerminalScopes=maxTerminalScopes;this.count=0;this.seen=new Map();this.scopes=new Map();this.correlator=new TerminalCorrelation({sessionId,enabled:true,maxScopes:maxTerminalScopes});}
 envelope(n,e){if(n.schema!==CONTRACT||n.sessionId!==this.sessionId||!n.scopeId?.startsWith(this.sessionId+':')||!Number.isInteger(n.threadId)||n.threadId<0||n.targetLife!==e.enemyLifeId||typeof n.targetPointer!=='string'||!n.targetLife.startsWith(n.targetPointer+':')||!Number.isFinite(n.enteredAt)||!Number.isFinite(n.returnedAt)||n.enteredAt<0||n.returnedAt<n.enteredAt||n.returnedAt>e.t)throw Error('Combat scope identity or clock mismatch');}
 transform(batch){
  if(!Array.isArray(batch)||batch.length>this.maxBatch)throw Error('Combat research batch limit');const out=[];
  for(const original of batch){if(!original||typeof original.id!=='string'||!Number.isFinite(original.t)||original.t<0||original.sessionId&&original.sessionId!==this.sessionId)throw Error('Combat event identity mismatch');
   const signature=canonical(original),old=this.seen.get(original.id);if(old){if(old.signature!==signature)throw Error('Conflicting combat delivery');out.push(...structuredClone(old.events));continue;}
   if(this.seen.size>=this.maxEvents)throw Error('Combat research identity limit');
   let e={...original,sessionId:this.sessionId},events=[e];
   if(e.kind==='damage'&&e.nativeCombat){const n=e.nativeCombat;this.envelope(n,e);if(n.status!=='returned'||n.endTargetLife!==n.targetLife||typeof n.critical!=='boolean'||n.criticalByte!==Number(n.critical)||!ownerValid(n.owner)||(!(e.allocations||e.mechanicAllocations)&&n.capturedOwnerId!==(e.ownerId??null))||typeof n.ownerConflict!=='boolean'||!Number.isFinite(n.beforeHp)||!Number.isFinite(n.afterHp)||!Number.isFinite(n.childrenHpLoss)||n.childrenHpLoss<0||n.exclusiveHpLoss!==e.amount||Math.max(0,Math.max(0,Math.max(0,n.beforeHp)-Math.max(0,n.afterHp))-n.childrenHpLoss)!==e.amount)throw Error('HP terminal evidence mismatch');
    if(this.scopes.has(n.scopeId))throw Error('HP scope reused for a different event');if(this.scopes.size>=this.maxTerminalScopes)throw Error('Combat terminal scope limit');this.scopes.set(n.scopeId,e.id);
    let preparedAgreement='no-prepared-scope',reason=null;
    if(n.prepared){const p=n.prepared;if(p.schema!==CONTRACT||p.sessionId!==this.sessionId||p.threadId!==n.threadId||!p.scopeId?.startsWith(this.sessionId+':')||!Array.isArray(p.hpScopeIds)||!p.hpScopeIds.includes(n.scopeId)||!ownerValid(p.owner)||typeof p.critical!=='boolean')throw Error('PreparedHit identity mismatch');
     preparedAgreement='separate-or-ambiguous-scope';
     if(p.status!=='returned')reason='prepared-scope-incomplete';
     else if(p.hpScopeIds.length===1&&p.enclosingHpScopeId===n.parentHpScopeId&&p.targetPointer===n.targetPointer&&p.targetLife===n.targetLife&&ownerProven(p.owner,e.ownerId??null)&&ownerProven(n.owner,e.ownerId??null)){
      if(p.critical!==n.critical)throw Error('PreparedHit and HP terminal critical flags conflict');preparedAgreement='exact-target-owner-scope-agreement';
     }
    }
    if(n.ownerConflict)reason='conflicting-native-owner-evidence';else if(!ownerProven(n.owner,e.ownerId??null))reason='independent-owner-not-proven';
    if(e.allocations||e.mechanicAllocations)reason='split-damage-no-per-owner-crit';
    if(typeof e.crit==='boolean'&&e.crit!==n.critical)throw Error('Legacy/terminal critical flag conflict');
    e={...e,combatProvenance:{contract:CONTRACT,scopeId:n.scopeId,preparedAgreement,criticalStatus:reason?'unknown':n.critical?'verified-critical':'verified-noncritical',reason,naAvailable:false}};events=[e];
    if(!reason){const route=damageRoute(e).route;this.correlator.begin({sessionId:this.sessionId,scopeId:n.scopeId,threadId:n.threadId,enemyLifeId:n.targetLife,ownerId:e.ownerId??null,critical:n.critical,route,contract:'ProcessIncomingDamageHit.isCritical'});const obs=this.correlator.complete(n.scopeId,{...e,ownerId:e.ownerId??null,hpScopeId:n.scopeId,threadId:n.threadId});if(obs){obs.hitId=n.scopeId+':hp-loss';obs.basis='Research HP terminal: build-matched isCritical argument; exact returned HP scope, thread, target lifetime and independent owner agreement; PreparedHit relation: '+preparedAgreement;e={...e,hitId:obs.hitId,attackId:obs.attackId,hitRoute:route};events=[e,obs];}}
   }
   if(e.kind==='death'&&e.nativeDeath){const n=e.nativeDeath;this.envelope(n,e);if(n.status!=='returned'||n.wasDead!==false||n.markedDead!==true||n.endTargetLife!==n.targetLife||!ownerValid(n.lethal)||!ownerValid(n.attackerAtEntry)||typeof n.enclosingHpVerified!=='boolean')throw Error('Death native evidence mismatch');
    if(!n.enclosingHpVerified&&n.enclosingHpScopeId!==null)throw Error('Unverified HP enclosure');
    if(this.scopes.has(n.scopeId))throw Error('Death scope reused');if(this.scopes.size>=this.maxTerminalScopes)throw Error('Combat terminal scope limit');this.scopes.set(n.scopeId,e.id);
    if(n.enclosingHpVerified&&(!n.hpAtEntry||n.hpAtEntry.scopeId!==n.enclosingHpScopeId||n.hpAtEntry.targetPointer!==n.targetPointer||n.hpAtEntry.targetLife!==n.targetLife||n.hpAtEntry.threadId!==n.threadId))throw Error('Death/HP enclosure mismatch');
    if(e.creditConfirmed===true&&!ownerProven(n.lethal,e.ownerId))throw Error('Existing lethal credit conflicts with independent native mapping');
    const reason=lethalMappingReason({...n.lethal,conflicting:n.attackerAtEntry?.resolvedId&&n.lethal.resolvedId&&n.attackerAtEntry.resolvedId!==n.lethal.resolvedId});
    const diagnostic={contract:CONTRACT,verified:true,sessionId:this.sessionId,enemyLifeId:e.enemyLifeId,scopeId:n.scopeId,reason:!e.creditConfirmed&&reason==='resolved-native-hero'?'mapped-source-without-confirmed-kill-credit':reason,enclosingHpScopeId:n.enclosingHpVerified?n.enclosingHpScopeId:null,basis:'Independent native lethal-pointer/class/ID diagnostics; enclosure is not kill or reward attribution'};
    events=[{...e,killDiagnostic:diagnostic}];
   }
   this.seen.set(original.id,{signature,events:structuredClone(events)});out.push(...events);
  }
  if(this.count+out.length>this.maxEvents)throw Error('Combat research event limit');this.count+=out.length;return out;
 }
}
