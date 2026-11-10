// Catalog-checked, synchronous scopes only. This is prepended by capture.mjs.
// No owner is inferred from summon type, damage amount, proximity or DPS share.
function installAttributionHooks({method,attach,thread,safe,heroId,text,emit,game,field}) {
 const installed=[],unavailable=[];
 const poison=installPoisonCreditHooks({method,attach,thread,safe,heroId,emit,game});
 const specs=[
  ['CaptainHeroStatBridge','ApplyCaptainFixedSkillDamage',['CaptainController','IDamageable','System.Single','UnityEngine.Color'],0,null,'captain-fixed-skill','CaptainController','ownerHero'],
  ['TalentSkillLightningBarrier130','TryReflectRangedHitToAttacker',['SimpleEnemy','System.Single','UnityEngine.Vector3'],null,null,'lightning-barrier-reflect'],
  ['TalentSkillAbsoluteZero86','TryExecuteOnIceAttack',['HeroUnit','IDamageable'],0,null,'absolute-zero-execute'],
  ['ElementDebuffDamageRuntime','ApplyElementDebuffTickDamage',['BuffReceiver','BuffReceiver.BuffRuntime','System.String','System.Single'],null,2,'status'],
  ['SkillGroup_TurretLaunch','ApplySkillDamageWithElementTint',['IDamageable','System.Single','HeroUnit','System.Boolean'],2,null,'turret-impact'],
  ['SummonTreasureDamageRuntime','ApplyHit',['UnityEngine.Component','IDamageable','System.Single','System.String','HeroUnit','System.Boolean'],4,null,'summon'],
  ['WeaponSkillLightningChainCombat','ApplyLightningDamage',['HeroUnit','SimpleEnemy','System.Single','UnityEngine.Color','System.String','System.String'],0,5,'lightning-chain'],
  ['ElementDebuffDamageRuntime','ApplyDamageAndNotify',['BuffReceiver','BuffReceiver.BuffRuntime','System.String','System.Single'],null,2,'status']
 ];
 for(const [cls,name,signature,ownerIndex,labelIndex,category,ownerClass,ownerField] of specs){
  let m,ownerOff;try{m=method(cls,name,signature);if(ownerField)ownerOff=field(ownerClass,ownerField);}catch(e){unavailable.push(cls+'.'+name+': '+e.message);continue;}
  const shift=m.static?0:1;
  attach(m,{
   onEnter(args){this.attributionFrame=safe(()=>{
    const ownerArgument=ownerField?args[ownerIndex+shift]:null;const resolveOwner=ownerField?()=>{try{const p=ownerArgument;return !p||p.isNull()?null:heroId(p.add(ownerOff).readPointer());}catch{return null;}}:null;
    const frame={resolveOwner,kind:'attribution',category,label:labelIndex===null?category:text(args[labelIndex+shift])||category,ownerId:resolveOwner?resolveOwner():ownerIndex===null?null:heroId(args[ownerIndex+shift]),ownerBasis:ownerField?cls+'.'+name+' → '+ownerClass+'.'+ownerField+' → StatOwnerHeroId':ownerIndex===null?null:cls+'.'+name+' owner argument → StatOwnerHeroId'};
    if(name==='ApplyElementDebuffTickDamage'&&frame.label==='100007'&&poison.available){frame.poisonReceiver=args[shift].toString();frame.poisonHits=[];frame.poisonCredits=[];frame.poisonHitCount=0;poison.track(frame);}thread().scopes.push(frame);return frame;
   });},
   onLeave(){safe(()=>{const stack=thread().scopes,index=stack.lastIndexOf(this.attributionFrame);if(index>=0)stack.splice(index,1);if(this.attributionFrame?.poisonHits)poison.finish(this.attributionFrame);});}
  });installed.push(cls+'.'+name);
 }
 return {installed,unavailable,poisonCredits:{available:poison.available,reason:poison.reason},bufferDamage:poison.bufferDamage,drain:poison.drain};
}

// Keep actual HP loss as the accounting authority. Credits never add damage.
function reconcilePoisonCredits(amount,receiver,credits){
 if(!Number.isFinite(amount)||amount<=0||!Array.isArray(credits)||!credits.length||credits.length>64)return null;
 const owners=new Map();let total=0;for(const c of credits){if(c.receiver!==receiver||typeof c.ownerId!=='string'||!/^\d+$/.test(c.ownerId||'')||!Number.isFinite(c.amount)||c.amount<=0)return null;total+=c.amount;owners.set(c.ownerId,(owners.get(c.ownerId)||0)+c.amount);}
 // No scaling or proportional redistribution, including for rounding excess.
 if(total>amount)return null;return [...owners].map(([ownerId,amount])=>({ownerId,amount}));
}
function installPoisonCreditHooks({method,attach,thread,safe,heroId,emit,game}){
 const unavailable=reason=>({available:false,reason,bufferDamage:()=>false});if(!game||!emit)return unavailable('optional native context missing');
 const layout={"site":"0x69bca1","guards":[{"rva":"0x69bca1","bytes":[77,133,246]},{"rva":"0x69bc99","bytes":[15,41,180,36,128,0,0,0]},{"rva":"0x69bb3f","bytes":[15,41,124,36,112]},{"rva":"0xa104b1","bytes":[15,40,214]},{"rva":"0xa104bb","bytes":[232,96,182,200,255]},{"rva":"0xa1059c","bytes":[15,40,215]},{"rva":"0xa105a6","bytes":[232,117,181,200,255]}],"callers":{"0xa104c0":128,"0xa105ab":112}};
 let m;try{m=method('DPSManager','RegisterBuffDamageToHero',['HeroUnit','System.Single','BuffReceiver.BuffRuntime','BuffReceiver']);if(m.static)throw Error('Unexpected credit ABI');for(const g of layout.guards)for(let i=0;i<g.bytes.length;i++)if(game.base.add(g.rva).add(i).readU8()!==g.bytes[i])throw Error('Poison native byte mismatch');}catch(e){return unavailable(String(e));}
 const pending=new Set();const active=()=>thread().scopes.findLast(s=>s.poisonHits);
 attach(m,{onEnter(args){this.credit=safe(()=>{const f=active();if(!f)return null;const c={ownerId:heroId(args[1]),receiver:args[4].toString(),amount:null,caller:this.returnAddress.sub(game.base).toString()};const stack=thread().poisonCreditCalls??=[];stack.push(c);return c;});},onLeave(){safe(()=>{if(!this.credit)return;const stack=thread().poisonCreditCalls,index=stack.lastIndexOf(this.credit);if(index>=0)stack.splice(index,1);const f=active();if(f){if(f.poisonCredits.length<65)f.poisonCredits.push(this.credit);else f.poisonOverflow=true;}});}});
 attach({address:game.base.add(layout.site)},{onEnter(){safe(()=>{const c=thread().poisonCreditCalls?.at(-1),offset=layout.callers[c?.caller];if(c&&offset)c.amount=this.context.rsp.add(offset).readFloat();});}});

 for(const g of RESIDUAL_GUARDS)for(let i=0;i<g.bytes.length;i++)if(game.base.add(g.rva).add(i).readU8()!==g.bytes[i])throw Error('Residual byte mismatch');
 attach({address:game.base.add('0xa1039f')},{onEnter(){const f=active();if(!f)return;try{const list=this.context.r12,rows=[];if(!list.isNull()){const n=list.add(24).readS32(),array=list.add(16).readPointer();if(n<0||n>256)throw Error('Share count out of range');for(let i=0;i<n;i++){const p=array.add(32+i*16),rt=p.readPointer(),hero=rt.add(48).readPointer(),summon=rt.add(80).readPointer();let id=null;try{id=heroId(hero);}catch{}rows.push({runtime:rt.toString(),contribution:p.add(8).readFloat(),heroPointer:hero.toString(),ownerId:id,isSummon:rt.add(76).readU8()!==0,summonPointer:summon.toString(),summonClass:summon.isNull()?null:ap.name(ap.objectClass(summon)).readUtf8String()});}}f.residualShares=rows;}catch(e){f.residualShares={error:String(e)};}}});
 return {available:true,track:f=>pending.add(f),drain(){for(const f of pending){for(const e of f.poisonHits)emit({...e,poisonCredit:{validated:false,basis:'capture stopped before credit reconciliation'}});f.poisonHits=[];}pending.clear();},bufferDamage(e){if(e.poisonCredit)return false;const f=active();if(!f)return false;f.poisonHitCount++;if(e.ownerId||e.source!=='100007'||e.element!=='毒')return false;if(f.poisonHits.length>=16){f.poisonOverflow=true;return false;}f.poisonHits.push(e);return true;},finish(f){
  pending.delete(f);if(f.poisonHits.length)emit({kind:'research',phase:'poison-residual',receiver:f.poisonReceiver,hits:f.poisonHits,credits:f.poisonCredits,shares:f.residualShares});for(const e of f.poisonHits){const allocations=!f.poisonOverflow&&f.poisonHitCount===1&&f.poisonHits.length===1?reconcilePoisonCredits(e.amount,f.poisonReceiver,f.poisonCredits):null;const credit={validated:!!allocations,basis:'game RegisterBuffDamageToHero credits paired with one actual poison HP-loss event; residual remains unknown'};emit({...e,...(allocations?{allocations,ownerBasis:credit.basis}:{}),poisonCredit:credit});}f.poisonHits=[];
 }};
}
