// Research-only exact ledger. No Frida imports; rebuild exclusively from journals.
import {canonical} from '../../event-identity.mjs';
import {int64} from '../../money.mjs';
const scoped=(s,x)=>typeof x==='string'&&x.startsWith(s+':');
const positive=x=>{const n=int64(x);if(n<=0n)throw Error('Expected positive accepted amount');return n;};
export class GoldLedger {
 constructor(sessionId,{maxEvidence=25000}={}){this.sessionId=sessionId;this.maxEvidence=maxEvidence;this.seen=new Map();this.credits=new Map();this.runs=new Map();this.reversals=new Map();this.obligations=new Map();this.sources=new Map();this.failed=false;}
 ingest(e){
  if(this.failed)throw Error('Gold ledger poisoned; reconstruct from validated journal');
  try{return this.apply(e);}catch(error){this.failed=true;throw error;}
 }
 apply(e){
  if(e.sessionId!==this.sessionId||!scoped(this.sessionId,e.id)||!Number.isFinite(e.t)||e.t<0)throw Error('Invalid research ledger session/identity/time');
  const signature=canonical(e),old=this.seen.get(e.id);if(old!==undefined){if(old!==signature)throw Error('Conflicting Gold delivery');return false;}
  if(this.seen.size>=this.maxEvidence)throw Error('Gold ledger evidence limit');
  const run=id=>{if(!scoped(this.sessionId,id))throw Error('Foreign Cow run');let r=this.runs.get(id);if(!r){r={id,carryIn:true,state:'open'};this.runs.set(id,r);}return r;};
  const n=e.evidence;
  if(!n||n.verified!==true)throw Error('Missing accepted-write evidence');
  if(n.action==='credit'){
   const amount=positive(n.amount);if(!scoped(this.sessionId,n.transactionId)||this.credits.has(n.transactionId))throw Error('Duplicate transaction identity');
   if(!['mining_residence','tower_cycle','cow','stackable','deferred'].includes(n.path)||n.item!=='1')throw Error('Unsupported currency path');
   if(n.path==='mining_residence'||n.path==='tower_cycle'){
    const expected=n.path==='mining_residence'?'0x6729cd':'0x71a315';
    const current=int64(n.current),requested=int64(n.requested),clamped=int64(n.clamped),after=int64(n.after);
    const accepted=n.path==='tower_cycle'?BigInt.asIntN(32,clamped):clamped;
    if(current<0n||clamped<0n||clamped>requested||accepted!==amount||after!==current+amount||n.setterReturn!==expected||n.setterReturned!==true||!n.dictionary)throw Error('Unproven accepted warehouse write');
   }
   if(n.path==='cow'&&!scoped(this.sessionId,n.operationId))throw Error('Cow operation identity required');
   if(n.provenance)validateProvenance(this.sessionId,n.provenance);
   const row={...structuredClone(n),t:e.t,remaining:amount.toString(),state:n.path==='cow'?'provisional':'finalized',runId:null};this.credits.set(n.transactionId,row);
  }else if(n.action==='cow_link'){
   const r=run(n.runId);if(r.state!=='open'||!scoped(this.sessionId,n.operationId))throw Error('Cow link outside open run');
   const rows=[...this.credits.values()].filter(c=>c.operationId===n.operationId);
   if(rows.length!==1||rows[0].runId)throw Error('Ambiguous Cow credit link');
   if(n.item!=='1'||int64(n.amount)!==int64(rows[0].amount))throw Error('Cow credited amount conflict');
   rows[0].runId=n.runId;
  }else if(n.action==='cow_begin'){
   const r=run(n.runId);if(r.observedBegin||r.state!=='open'||[...this.credits.values()].some(c=>c.runId===r.id))throw Error('Cow run reused');r.observedBegin=true;r.carryIn=false;
  }else if(n.action==='rollback'){
   const amount=positive(n.amount),before=int64(n.before),after=int64(n.after);
   if(n.item!=='1'||before-after!==amount||after<0n||n.setterReturned!==true||!['0x5f23fb','0x5f2435','0x5fc46f','0x5fc47d'].includes(n.setterReturn))throw Error('Unproven Cow reversal');
   const r=n.runId?run(n.runId):null;if(r&&r.state!=='open')throw Error('Rollback after finalized run');
   if(!r&&!scoped(this.sessionId,n.operationId))throw Error('Unscoped rollback');
   // Only whole proven single-operation credits are linked. Run-level reversals
   // may include carry-in: no invented allocation among heroes or transactions.
   this.reversals.set(e.id,{...n,amount:amount.toString()});
   if(!r){const rows=[...this.credits.values()].filter(c=>c.operationId===n.operationId);if(rows.length!==1||int64(rows[0].remaining)!==amount)throw Error('Immediate rollback conflict');rows[0].remaining='0';rows[0].state='reversed';}
  }else if(n.action==='cow_end'){
   const r=run(n.runId);if(r.state!=='open'||!['finalized','rolled_back'].includes(n.state))throw Error('Conflicting Cow finalization');
   const rows=[...this.credits.values()].filter(c=>c.runId===r.id&&c.state==='provisional');
   if(n.state==='rolled_back'){
    const reversed=[...this.reversals.values()].filter(x=>x.runId===r.id).reduce((a,x)=>a+BigInt(x.amount),0n),observed=rows.reduce((a,x)=>a+BigInt(x.remaining),0n);
    if(reversed<observed||!r.carryIn&&reversed!==observed)throw Error('Cow rollback missing successful writes');
   }
   r.state=n.state;for(const c of rows){c.state=n.state==='finalized'?'finalized':'reversed';if(n.state==='rolled_back')c.remaining='0';}
  }else if(n.action==='operation_end'){
   if(!scoped(this.sessionId,n.operationId))throw Error('Unscoped Cow completion');
   const rows=[...this.credits.values()].filter(c=>c.operationId===n.operationId),accepted=int64(n.accepted);
   if(rows.length>1||accepted<0n||accepted>0n&&(rows.length!==1||!rows[0].runId||int64(rows[0].remaining)!==accepted)||accepted===0n&&rows.some(x=>x.remaining!=='0'))throw Error('Cow result contradicts writes/ledger');
   this.obligations.set(n.operationId,true);
  }else throw Error('Unknown research Gold action');
  this.seen.set(e.id,signature);return true;
 }
 snapshot(){
  const sum=rows=>rows.reduce((n,x)=>n+BigInt(x.amount),0n),credits=[...this.credits.values()],reversals=[...this.reversals.values()];
  const byPath={};for(const c of credits)byPath[c.path]=(BigInt(byPath[c.path]||'0')+BigInt(c.amount)).toString();
  return {researchOnly:true,complete:false,coverage:'partial; no source has complete live coverage',grossObservedExact:sum(credits).toString(),rollbackObservedExact:sum(reversals).toString(),netObservedChangeExact:(sum(credits)-sum(reversals)).toString(),finalizedObservedExact:credits.filter(c=>c.state==='finalized').reduce((n,c)=>n+BigInt(c.remaining),0n).toString(),provisionalObservedExact:credits.filter(c=>c.state==='provisional').reduce((n,c)=>n+BigInt(c.remaining),0n).toString(),unfinishedOperations:credits.filter(c=>c.path==='cow'&&!this.obligations.has(c.operationId)).length,runs:[...this.runs.values()],byPath,contributions:credits.filter(c=>c.provenance).map(c=>({transactionId:c.transactionId,accepted:c.amount,state:c.state,...c.provenance})),deferredGeneration:'unavailable; mixed sources and session carry-in unproven',perMinute:null,perHour:null};
 }
}
export function validateProvenance(session,p){
 if(!scoped(session,p.triggerId)||!['0x542536','0x541dbd'].includes(p.awardReturn)||p.heroVerified!==true||typeof p.triggerHero!=='string'||!p.triggerHero||p.rewardOwner!==null||p.accountRecipient!=='shared_warehouse'||p.resolverMatchesHero!==true)throw Error('Unverified hero/recipient provenance');
 if(!Array.isArray(p.equipment)||p.equipment.length>3)throw Error('Unbounded equipment contributors');
 const slots=new Set();for(const x of p.equipment){if(![1,2,3].includes(x.slot)||slots.has(x.slot)||!scoped(session,x.instanceId)||!Number.isFinite(x.flatGold)||x.flatGold<=0||x.acceptedShare!==null)throw Error('Unverified equipment contribution');slots.add(x.slot);}
 if(p.awardReturn==='0x542536'&&(!p.collectionCompleted||!p.equipment.length))throw Error('Basic Attack contribution not observed');
}
