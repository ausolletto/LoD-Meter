// Catalog-checked, synchronous scopes only. This is prepended by capture.mjs.
// No owner is inferred from summon type, damage amount, proximity or DPS share.
function installAttributionHooks({method,attach,thread,safe,heroId,text}) {
 const installed=[],unavailable=[];
 const specs=[
  ['SummonTreasureDamageRuntime','ApplyHit',['UnityEngine.Component','IDamageable','System.Single','System.String','HeroUnit','System.Boolean'],4,null,'summon'],
  ['WeaponSkillLightningChainCombat','ApplyLightningDamage',['HeroUnit','SimpleEnemy','System.Single','UnityEngine.Color','System.String','System.String'],0,5,'lightning-chain'],
  ['ElementDebuffDamageRuntime','ApplyDamageAndNotify',['BuffReceiver','BuffReceiver.BuffRuntime','System.String','System.Single'],null,2,'status']
 ];
 for(const [cls,name,signature,ownerIndex,labelIndex,category] of specs){
  let m;try{m=method(cls,name,signature);}catch(e){unavailable.push(cls+'.'+name+': '+e.message);continue;}
  const shift=m.static?0:1;
  attach(m,{
   onEnter(args){this.attributionFrame=safe(()=>{
    const frame={kind:'attribution',category,label:labelIndex===null?category:text(args[labelIndex+shift])||category,ownerId:ownerIndex===null?null:heroId(args[ownerIndex+shift]),ownerBasis:ownerIndex===null?null:cls+'.'+name+' owner argument → StatOwnerHeroId'};
    thread().scopes.push(frame);return frame;
   });},
   onLeave(){safe(()=>{const stack=thread().scopes,index=stack.lastIndexOf(this.attributionFrame);if(index>=0)stack.splice(index,1);});}
  });installed.push(cls+'.'+name);
 }
 return {installed,unavailable};
}
