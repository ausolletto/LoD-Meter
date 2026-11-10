// Explicit Phase 5.2 extension; callback-only reads. Installed exclusively by
// the isolated research bundle after ALL ABI, field and code guards pass.
function preparePhase52(api){
 const {hook,identifier,readString,i64,rva,record52,heroId,now,config}=api;
 const threads=new Map(),runs=new Map();
 const frames=id=>{if(!threads.has(id))threads.set(id,[]);return threads.get(id);};
 const top=(id,kind)=>frames(id).findLast(f=>f.kind===kind);
 const push=(id,f)=>{if(frames(id).length>=config.limits.maxDepth)throw Error('Phase52 depth limit');frames(id).push(f);return f;};
 const pop=(id,f)=>{if(frames(id).pop()!==f)throw Error('Phase52 scope mismatch');};
 const emit=n=>record52({verified:true,transactionId:identifier(),...n});
 const bool=v=>{const n=v.toInt32()&255;if(n>1)throw Error('Invalid native boolean');return n===1;};
 const run=p=>{const key=p.toString();if(!runs.has(key)){if(runs.size>=config.limits.maxEvidence)throw Error('Cow run limit');runs.set(key,identifier());}return runs.get(key);};
 function scope(name,kind,enter,leave){hook(name,{onEnter(args){this.f=push(this.threadId,{kind,operationId:identifier(),...enter?.call(this,args)});},onLeave(value){if(!this.f)return;leave?.call(this,this.f,value);pop(this.threadId,this.f);}});}
 scope('AutoGainManager.AddToWarehouse','warehouse',()=>({path:'mining_residence'}));
 scope('TowerAutoGoldRunner.GrantOnUnifiedCycle','warehouse',()=>({path:'tower_cycle'}));
 hook('DemoDiamondLimit.AllowedGain',{
  onEnter(args){const f=top(this.threadId,'warehouse'),caller=rva(this.returnAddress);if(!f||caller!==({mining_residence:'0x6729a5',tower_cycle:'0x71a2ed'})[f.path])return;if(f.clamp)throw Error('Repeated outer clamp');this.f=f;this.c={item:readString(args[0]),current:i64(args[1]),requested:i64(args[2])};},
  onLeave(value){if(this.f)this.f.clamp={...this.c,clamped:i64(value)};}
 });
 scope('HeroStatSystem.ApplyNormalAttackDamageFromProjectile','attack',function(args){const hero=args[0].add(0x70).readPointer(),resolver=args[0].add(0x88).readPointer();return {stat:args[0],resolverPointer:resolver,triggerId:identifier(),hero:hero.toString(),triggerHero:heroId(hero),resolver:resolver.toString(),resolverMatchesHero:!resolver.isNull()&&resolver.add(0x30).readPointer().equals(hero),equipment:[],collectionCompleted:false};});
 scope('HeroEquipStatResolver.CollectOnHitRestorePieces','equipment',function(args){const a=top(this.threadId,'attack');return {attack:a&&a.resolver===args[0].toString()&&args[0].add(0x30).readPointer().toString()===a.hero&&rva(this.returnAddress)==='0x5421c5'?a:null,pieces:[],current:null};},function(f){if(f.attack){if(f.attack.collectionCompleted)throw Error('Ambiguous repeated equipment collection');f.attack.equipment=f.pieces;f.attack.collectionCompleted=true;}});
 hook('WeaponSkillSimpleStatRuntime.TryGetEquippedAtSlot',{
  onEnter(args){const f=top(this.threadId,'equipment');if(!f?.attack||rva(this.returnAddress)!=='0x531af4')return;if(args[0].toString()!==f.attack.hero)throw Error('Equipment hero conflict');this.f=f;this.slot=args[1].toInt32();this.output=args[2];f.current=null;},
  onLeave(value){if(this.f&&bool(value)){const p=this.output.readPointer();if(!p.isNull())this.f.current={slot:this.slot,pointer:p.toString(),instanceId:this.f.attack.triggerId+':equipment:'+this.slot+':'+p.toString()};}}
 });
 hook('@pieceAdd',{
  onEnter(args){const f=top(this.threadId,'equipment');if(!f?.attack||rva(this.returnAddress)!=='0x531c99')return;if(!f.current)throw Error('Missing equipment contributor');const gold=args[1].add(0x14).readFloat();if(!Number.isFinite(gold))throw Error('Nonfinite equipment Gold');this.f=f;this.p={...f.current,flatGold:gold,acceptedShare:null};},
  onLeave(){if(this.f&&this.p.flatGold>0){if(this.f.pieces.length>=3||this.f.pieces.some(p=>p.slot===this.p.slot))throw Error('Equipment contribution limit');this.f.pieces.push(this.p);}}
 });
 scope('WaveSpawner.RecordCowStageIncome','cow_credit',function(args){return {item:readString(args[1]),requested:String(args[2].toInt32()),write:null};},function(f,value){if(f.item==='1')emit({action:'operation_end',operationId:f.operationId,accepted:String(value.toInt32())});});
 hook('CowStageData.TryBeginRewardRun',{onEnter(args){this.p=args[0];},onLeave(value){if(this.p&&bool(value)){const id=identifier();runs.set(this.p.toString(),id);emit({action:'cow_begin',runId:id});}}});
 hook('CowStageData.TryRecordCredited',{
  onEnter(args){const f=top(this.threadId,'cow_credit');if(!f||f.item!=='1'||rva(this.returnAddress)!=='0x5f23b3')return;this.f=f;this.row={runId:run(args[0]),item:readString(args[1]),amount:i64(args[2])};},
  onLeave(value){if(this.f&&bool(value))emit({action:'cow_link',operationId:this.f.operationId,...this.row});}
 });
 scope('CowStageData.TryRollbackCreditedRewards','cow_rollback',function(args){return {runId:run(args[0]),pointer:args[0].toString(),reads:new Map(),writes:0};},function(f,value){if(bool(value)){emit({action:'cow_end',runId:f.runId,state:'rolled_back'});runs.delete(f.pointer);}else if(f.writes)throw Error('Partial Cow rollback');});
 // The run pointer is scoped across normal returns; an unobserved begin remains
 // carry-in. Finalization clears bookkeeping, and must never create currency.
 scope('CowStageData.CommitRewardRun','cow_finalize',function(args){return {runId:run(args[0]),pointer:args[0].toString(),active:args[0].add(0x28).readU8()===1};},function(f){if(f.active){emit({action:'cow_end',runId:f.runId,state:'finalized'});runs.delete(f.pointer);}});
 hook('@getBalance',{
  onEnter(args){const f=top(this.threadId,'cow_rollback');if(!f||rva(this.returnAddress)!=='0x5fc446')return;this.f=f;this.key=args[0].toString()+':'+readString(args[1]);},
  onLeave(value){if(this.f)this.f.reads.set(this.key,i64(value));}
 });
 function writeEnter(args,remove){
  const caller=rva(this.returnAddress);if(!['0x6729cd','0x71a315','0x7297b4','0x5f23fb','0x5f2435','0x5fc46f','0x5fc47d'].includes(caller))return;
  const item=readString(args[1]);
  if(item!=='1')return;
  const dictionary=args[0].toString(),after=remove?'0':i64(args[2]),w=top(this.threadId,'warehouse'),c=top(this.threadId,'cow_credit'),r=top(this.threadId,'cow_rollback');
  if(w&&caller===({mining_residence:'0x6729cd',tower_cycle:'0x71a315'})[w.path]){
   if(!w.clamp||w.committed)throw Error('Missing/duplicate warehouse commit');const a=w.path==='tower_cycle'?String(parseInt(int64(w.clamp.clamped).toString(16).slice(-8),16)|0):w.clamp.clamped;
   this.row={action:'credit',path:w.path,item,amount:a,...w.clamp,dictionary,after,setterReturn:caller,setterReturned:true};this.scope=w;
  }else if(c&&caller==='0x7297b4'){this.credit=c;this.write={dictionary,after};
  }else if(c&&['0x5f23fb','0x5f2435'].includes(caller)){
   if(!c.write||c.write.dictionary!==dictionary)throw Error('Missing Cow prior write');const before=c.write.after;
   this.row={action:'rollback',operationId:c.operationId,item,before,after,amount:int64(before).sub(int64(after)).toString(),setterReturn:caller,setterReturned:true};
  }else if(r&&['0x5fc46f','0x5fc47d'].includes(caller)){
   const key=dictionary+':'+item,before=r.reads.get(key);if(before===undefined)throw Error('Missing Cow reversal balance read');r.reads.delete(key);
   this.rollback=r;this.row={action:'rollback',runId:r.runId,item,before,after,amount:int64(before).sub(int64(after)).toString(),setterReturn:caller,setterReturned:true};
  }
 }
 function writeLeave(value){if(this.remove&&this.row&&!bool(value))return;if(this.credit)this.credit.write=this.write;if(this.row){if(this.scope)this.scope.committed=true;if(this.rollback)this.rollback.writes++;emit(this.row);}}
 hook('@setBalance',{onEnter(args){writeEnter.call(this,args,false);},onLeave:writeLeave});
 hook('@removeBalance',{onEnter(args){this.remove=true;writeEnter.call(this,args,true);},onLeave:writeLeave});
 return {
  decorate(row,thread){
   if(row.kind!=='stackable')return row;
   const c=top(thread,'cow_credit');if(c?.item==='1')row.cowOperation=c.operationId;
   const a=top(thread,'attack'),caller=row.chain?.caller;
   if(a&&a.triggerHero&&a.resolverMatchesHero&&a.stat.add(0x70).readPointer().toString()===a.hero&&a.stat.add(0x88).readPointer().toString()===a.resolver&&a.resolverPointer.add(0x30).readPointer().toString()===a.hero&&['0x541dbd','0x542536'].includes(caller)&&(caller!=='0x542536'||a.collectionCompleted&&a.equipment.length))row.provenance={triggerId:a.triggerId,triggerHero:a.triggerHero,heroVerified:true,resolverMatchesHero:true,equipment:caller==='0x542536'?a.equipment:[],collectionCompleted:a.collectionCompleted,awardReturn:caller,rewardOwner:null,accountRecipient:'shared_warehouse'};
   return row;
  },
  openScopes(){return [...threads.values()].reduce((n,s)=>n+s.length,0);}
 };
}
