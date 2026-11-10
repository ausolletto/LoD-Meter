import {ResearchAdapter as Phase51Adapter} from '../phase51/adapter.mjs';
import {GoldLedger} from './ledger.mjs';
export class ResearchAdapter extends Phase51Adapter {
 constructor(sessionId,limits={}){super(sessionId,limits);this.gold=new GoldLedger(sessionId,limits);this.outputCount=0;this.poisoned=false;}
 transform(batch){
  if(this.poisoned)throw Error('Research adapter poisoned; reconstruct validated wire');
  try{
   if(!Array.isArray(batch)||batch.length>2000)throw Error('Research batch limit');
   const out=[];
   const ledger=(e,n)=>{
    const row={id:this.sessionId+':phase52:'+n.transactionId+':'+n.action,sessionId:this.sessionId,t:e.t,kind:'capability',metric:'phase52_gold_ledger',available:false,evidence:n};
    if(!this.gold.ingest(row))return;
    out.push(row);
    if(n.action==='credit'&&['mining_residence','tower_cycle'].includes(n.path))out.push({id:row.id+':reward',sessionId:this.sessionId,t:e.t,kind:'reward',resource:'gold',amount:n.amount,actual:true,awardId:this.sessionId+':phase52:'+n.transactionId,rewardSource:'unknown',sourceVerified:false,researchPath:n.path});
   };
   for(const original of batch){
    if(original.sessionId&&original.sessionId!==this.sessionId)throw Error('Research session mismatch');
    const n=original.nativeEvidence52;
    if(n){if(!original.id||!Number.isFinite(original.t))throw Error('Invalid evidence envelope');out.push({...original,sessionId:this.sessionId});ledger(original,n);continue;}
    const rows=super.transform([original]),native=original.nativeEvidence,cow=native?.cowOperation;
    out.push(...rows.filter(e=>!cow||!['reward','gold_attribution'].includes(e.kind)));
    for(const r of rows.filter(e=>e.kind==='reward'&&e.resource==='gold')){
     ledger(r,{action:'credit',verified:true,transactionId:native.occurrenceId,item:'1',amount:r.amount,path:cow?'cow':native.kind==='deferred'?'deferred':'stackable',operationId:cow??null,provenance:native.provenance??null});
    }
   }
   if(this.outputCount+out.length>this.maxEvents)throw Error('Research event limit exceeded');this.outputCount+=out.length;return out;
  }catch(error){this.poisoned=true;throw error;}
 }
}
