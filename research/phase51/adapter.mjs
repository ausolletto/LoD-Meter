import {ObservationBridge} from '../phase5/observation-bridge.mjs';
import {canonical} from '../../event-identity.mjs';
import {int64} from '../../money.mjs';
const one=(rows,name)=>{if(!Array.isArray(rows)||rows.length!==1)throw Error('Expected exactly one '+name);return rows[0];};
export class ResearchAdapter {
 constructor(sessionId,{maxEvidence=25000,maxEvents=150000}={}){this.sessionId=sessionId;this.bridge=new ObservationBridge({sessionId,approved:true});this.seen=new Map();this.damageIds=new Map();this.count=0;this.maxEvents=maxEvents;this.maxEvidence=maxEvidence;this.serial=0;}
 transform(batch){
  if(!Array.isArray(batch)||batch.length>2000)throw Error('Research batch limit');
  const out=[];
  if(batch.length&&!this.started){this.started=true;out.push({id:this.sessionId+':research-gold-coverage-disabled',sessionId:this.sessionId,t:batch[0].t,kind:'capability',metric:'reward_gold',available:false,basis:'Research terminal samples are partial; complete farming income rates are unavailable'});}
  for(const original of batch){
   if(!original||typeof original.id!=='string'||!Number.isFinite(original.t))throw Error('Invalid research event');
   const e={...original,sessionId:this.sessionId};if(original.sessionId&&original.sessionId!==this.sessionId)throw Error('Research session mismatch');
   if(e.kind==='damage'&&e.nativeCrit){
    const previous=this.damageIds.get(e.id),signature=canonical(e);if(previous){if(previous.signature!==signature)throw Error('Conflicting damage callback');out.push(...previous.events);continue;}
    const n=e.nativeCrit;let events=[e];
    if(n.supported===true){
     if(n.route!=='normal'||n.caller!=='0x54174e'||n.hpEntries!==1||n.enemyLifeId!==e.enemyLifeId||n.ownerId!==(e.ownerId??null)||!Number.isInteger(n.threadId))throw Error('Unsupported or conflicting crit provenance');
     const frame=this.bridge.beginPrepared(n.threadId,{targetLife:n.enemyLifeId,ownerId:n.ownerId,critical:n.critical,attackId:n.attackId,route:n.route,provenanceVerified:true,basis:n.basis});
     if(!frame)throw Error('Missing critical-hit frame');
     const linked=this.bridge.correlateDamage(n.threadId,e,frame);this.bridge.endPrepared(n.threadId,frame);
     if(linked.observations.length!==1)throw Error('Critical-hit correlation rejected');events=[linked.damage,...linked.observations];
    }
    this.damageIds.set(e.id,{signature,events});out.push(...events);continue;
   }
   out.push(e);
   const n=e.nativeEvidence;if(!n)continue;
   if(!n.occurrenceId?.startsWith(this.sessionId+':')||n.returnedNormally!==true)throw Error('Unverified native occurrence');
   const old=this.seen.get(n.occurrenceId),signature=canonical(n);if(old){if(old!==signature)throw Error('Conflicting native occurrence');continue;}
   if(this.seen.size>=this.maxEvidence)throw Error('Native evidence limit');this.seen.set(n.occurrenceId,signature);
   if(n.kind==='cow'){if(typeof n.handled!=='boolean')throw Error('Invalid Cow staging result');int64(n.requested);continue;}
   if(n.kind==='pending'){for(const c of n.clamps||[]){int64(c.current);int64(c.requested);if(int64(c.accepted)<0n)throw Error('Negative pending acceptance');}continue;}
   if(n.kind==='stackable'&&n.item!=='1')continue;
   let accepted,path,commitTime=n.returnedAt??e.t;
   if(!Number.isFinite(commitTime)||commitTime<0||commitTime>e.t)throw Error('Invalid terminal timestamp');
   if(n.kind==='stackable'){
    int64(n.requested);accepted=int64(n.accepted);path='stackable-return';
    if(accepted>0n){const c=one(n.clamps,'stackable clamp');if(c.caller!=='0x729792'||int64(c.accepted)!==accepted||int64(c.requested)!==int64(n.requested)||accepted>int64(n.requested)||int64(c.current)+accepted>(1n<<63n)-1n)throw Error('Stackable terminal acceptance mismatch');}
   }else if(n.kind==='deferred'){
    if(!n.clamps?.length&&!n.markers?.length){continue;} // no observed currency commit
    const c=one(n.clamps,'deferred clamp');accepted=int64(c.accepted);path='deferred-gold-setter';
    if(c.caller!=='0x7ca004'||accepted<0n||accepted>int64(c.requested))throw Error('Deferred clamp mismatch');
    if(accepted>0n||n.markers?.length){const m=one(n.markers,'deferred commit marker'),x=one(n.transforms,'deferred transform');if(m.caller!=='0x7ca055'||int64(m.postCommitTotal)!==int64(c.current)+accepted||int64(x.output)!==int64(c.requested)||x.source!=='CoinGrantUtil.FlushPending')throw Error('Deferred commit evidence mismatch');int64(x.input);if(!Number.isFinite(m.t)||m.t<0||m.t>commitTime)throw Error('Missing deferred commit timestamp');commitTime=m.t;}
   }else throw Error('Unknown native evidence kind');
   if(accepted<0n)throw Error('Negative currency acceptance');
   const reward=this.bridge.acceptedGold({transactionId:n.occurrenceId,accepted:accepted.toString(),t:commitTime,path,commitConfirmed:true});
   if(reward){out.push(reward);if(n.kind==='stackable'&&n.chain){if(!n.chain.occurrenceId?.startsWith(this.sessionId+':'))throw Error('Foreign wrapper occurrence');const a=this.bridge.attributeGold(reward,{terminalAwardId:reward.awardId,wrapperReturnRva:n.chain.caller,callChainVerified:true,triggerId:n.chain.occurrenceId});if(a)out.push(a);}}
  }
  if(this.count+out.length>this.maxEvents)throw Error('Research event limit exceeded');this.count+=out.length;
  return out;
 }
}
