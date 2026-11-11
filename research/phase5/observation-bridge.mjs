// Inert, dependency-injected boundary adapter. NOT loaded by capture.mjs.
// It does not import Frida, resolve addresses or install hooks. A future approved
// research host must supply verified native frames and the existing HP-loss event.
import {validateTelemetry} from '../../telemetry.mjs';
import {int64} from '../../money.mjs';
export class ObservationBridge {
 constructor({sessionId,approved=false}={}){this.sessionId=sessionId;this.enabled=approved===true&&typeof sessionId==='string'&&!!sessionId;this.sequence=0;this.commits=new Map();this.transactions=new Map();}
 beginPrepared(thread,{targetLife,ownerId,critical,attackId,route,provenanceVerified=false,basis}){
  if(!this.enabled)return null;
  // The PreparedHit normal flag is not sufficient to classify projectile routes.
  if(!provenanceVerified||!targetLife||!attackId||typeof critical!=='boolean'||!basis)return null;
  const frame={targetLife,ownerId:ownerId??null,critical,attackId,route,basis,consumed:false};
  const stack=this.commits.get(thread)||[];stack.push(frame);this.commits.set(thread,stack);return frame;
 }
 endPrepared(thread,frame){const stack=this.commits.get(thread)||[];if(stack.at(-1)!==frame)throw Error('PreparedHit stack mismatch');stack.pop();}
 correlateDamage(thread,event,frame){
  if(!this.enabled||!frame||this.commits.get(thread)?.at(-1)!==frame||frame.consumed)return {damage:event,observations:[]};
  if(event.kind!=='damage'||event.actual!==true||event.sessionId!==this.sessionId||event.enemyLifeId!==frame.targetLife||(event.ownerId??null)!==frame.ownerId||event.allocations||event.mechanicAllocations||typeof event.crit==='boolean'&&event.crit!==frame.critical)return {damage:event,observations:[]};
  const hitId=this.sessionId+':observed-hit:'+(++this.sequence),damage={...event,hitId,attackId:frame.attackId,hitRoute:frame.route};
  const observation={kind:'crit_observation',id:hitId+':crit',sessionId:this.sessionId,t:event.t,hitTime:event.t,hitId,attackId:frame.attackId,enemyLifeId:event.enemyLifeId,ownerId:frame.ownerId,route:frame.route,crit:frame.critical,verified:true,basis:frame.basis};
  validateTelemetry(damage);validateTelemetry(observation);frame.consumed=true;return {damage,observations:[observation]};
 }
 acceptedGold({transactionId,accepted,t,path,commitConfirmed=false}){
  if(!this.enabled||!commitConfirmed)return null;
  if(!transactionId||!['stackable-return','deferred-gold-setter'].includes(path))throw Error('Unsupported Gold terminal identity');
  const amount=int64(accepted);if(amount<0n)throw Error('Negative acceptance');
  const key=path+':'+transactionId,old=this.transactions.get(key);
  if(old!==undefined){if(old!==accepted)throw Error('Conflicting terminal callback');return null;}
  this.transactions.set(key,accepted);if(amount===0n)return null;
  // Keep source unknown until independently verified. Pending drop values,
  // previews, balance reads and modifiers never enter this method as awards.
  return {kind:'reward',id:this.sessionId+':gold:'+key,sessionId:this.sessionId,t,resource:'gold',amount:accepted,actual:true,awardId:this.sessionId+':'+key,rewardSource:'unknown',sourceVerified:false};
 }
 attributeGold(reward,{terminalAwardId,wrapperReturnRva,callChainVerified=false,triggerId,rewardOwnerId=null,rewardOwnerBasis=null}={}){
  if(!this.enabled||!reward||terminalAwardId!==reward.awardId||!callChainVerified||!triggerId)return null;
  // Return sites from the pinned build, NOT broad enclosing function names.
  // One normal-attack function contains both kill-percent and flat BA grants.
  const source={'0x541dbd':'kill','0x542536':'basic_attack','0x57cb13':'kill'}[wrapperReturnRva];
  if(!source)return null;
  const ownerId=rewardOwnerBasis?rewardOwnerId:null;
  const e={kind:'gold_attribution',id:reward.id+':source',sessionId:reward.sessionId,t:reward.t,awardId:reward.awardId,verified:true,basis:'Verified wrapper-to-terminal occurrence chain at '+wrapperReturnRva,parts:[{source,amount:reward.amount,ownerId,rewardOwnerVerified:ownerId!==null,ownerBasis:rewardOwnerBasis,triggerId,triggerVerified:true,verified:true,basis:'Pinned native Gold call site '+wrapperReturnRva}]};
  validateTelemetry(e);return e;
 }
 reset(){this.commits.clear();this.transactions.clear();this.enabled=false;}
}
