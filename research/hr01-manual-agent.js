function installManualHr01(){
 const events=[],staticGet=new NativeFunction(game.getExportByName('il2cpp_field_static_get_value'),'void',['pointer','pointer']);let seq=0,errors=0;
 const summonScopes=new Map(),summonGenerations=new Map();
 const log=e=>events.push({seq:++seq,at:new Date().toISOString(),thread:Process.getCurrentThreadId(),summonContext:(summonScopes.get(Process.getCurrentThreadId())||[]).map(x=>({...x})),...e});
 const guard=fn=>{try{return fn();}catch(e){errors++;log({kind:'observer-error',message:String(e)});return null;}};
 const keys=['hpFlat','hpPctPoints','mpFlat','mpPctPoints','dmgReducePctPoints','bossDmgReducePctPoints','meleeDmgReducePctPoints','rangedDmgReducePctPoints','onHitHpFlat','onHitMpFlat','onHitMpPctPoints','onHitGoldFlat'];
 function instance(c){const f=ap.field(classes.get(c),Memory.allocUtf8String('<Instance>k__BackingField')),p=Memory.alloc(8);staticGet(f,p);return p.readPointer();}
 const bonus=p=>Object.fromEntries(keys.map((k,i)=>[k,p.add(i*4).readFloat()]));
 function snapshot(){const m=instance('CastleStatBonusManager'),c=instance('CastleBase');return {manager:m.toString(),total:m.isNull()?null:bonus(m.add(field('CastleStatBonusManager','_total'))),equipment:m.isNull()?null:bonus(m.add(field('CastleStatBonusManager','<EquipmentTotal>k__BackingField'))),castle:c.isNull()?null:{pointer:c.toString(),hp:c.add(field('CastleBase','_hp')).readFloat(),maxHp:c.add(field('CastleBase','maxHP')).readFloat()}};}
 function hero(p){const hb=p.add(field('HeroStatSystem','_hb')).readPointer(),er=p.add(field('HeroStatSystem','_equipResolver')).readPointer();return {object:p.toString(),heroId:hb.isNull()?null:text(hb.add(field('HeroBase','heroId')).readPointer()),heroName:hb.isNull()?null:text(hb.add(field('HeroBase','heroName')).readPointer()),preview:p.add(field('HeroStatSystem','_isPanelPreview')).readU8()!==0,equipmentResolver:er.toString(),enableEquipSnapshot:er.isNull()?null:er.add(field('HeroEquipStatResolver','enableEquipSnapshot')).readU8()!==0,key:p.add(field('HeroStatSystem','_bonusContributorKey')).readS32()};}
 for(const name of ['SetContributor','SetEquipmentContributor','RemoveContributor'])attach(method('CastleStatBonusManager',name),{onEnter(a){this.r=guard(()=>({kind:'contributor',action:name,key:a[1].toInt32(),name:name==='RemoveContributor'?null:text(a[2]),bonus:name==='RemoveContributor'?null:bonus(a[3]),before:snapshot()}));},onLeave(){guard(()=>{if(!this.r)return;this.r.after=snapshot();if(this.r.action!=='RemoveContributor'||JSON.stringify(this.r.before)!==JSON.stringify(this.r.after))log(this.r);});}});
 for(const name of ['PushCastleHpBonus','SetPanelPreview','ReleaseGlobalBonusContributions','OnDisable','OnDestroy'])attach(method('HeroStatSystem',name),{onEnter(a){this.p=a[0];this.r=guard(()=>({kind:'lifecycle',action:name,unit:hero(this.p),before:snapshot()}));},onLeave(){guard(()=>{if(!this.r)return;this.r.after=snapshot();if(name!=='OnDestroy')this.r.unitAfter=hero(this.p);log(this.r);});}});
 attach(method('CastleBase','ApplyCastleHpBonusNow',['System.Boolean']),{onEnter(a){this.r=guard(()=>({kind:'hp-update',fillToFull:(a[1].toInt32()&255)!==0,before:snapshot()}));},onLeave(){guard(()=>{if(this.r){this.r.after=snapshot();log(this.r);}});}});
 // HR01 only: identify actual summon lifecycle boundaries and any nested Castle registrations.
 // IDs/source pointers are read from the object after Init; OnEnable can precede initialization.
 function summon(p){const source=p.add(field('SummonUnit','_sourceHero')).readPointer();return {object:p.toString(),generation:summonGenerations.get(p.toString())||0,summonId:text(p.add(field('SummonUnit','_summonId')).readPointer()),poolKey:text(p.add(field('SummonUnit','_poolKey')).readPointer()),initialized:p.add(field('SummonUnit','_inited')).readU8()!==0,sourceHero:source.toString(),sourceHeroId:source.isNull()?null:text(source.add(field('HeroUnit','_cachedHeroId')).readPointer())};}
 const summonHooks=[];
 for(const name of ['Init','OnEnable','OnDisable','RecycleNow']){
  const m=method('SummonUnit',name);summonHooks.push({name,rva:m.address.sub(game.base).toString()});
  attach(m,{onEnter(a){this.p=a[0];this.tid=Process.getCurrentThreadId();this.r=guard(()=>{
   if(name==='Init')summonGenerations.set(this.p.toString(),(summonGenerations.get(this.p.toString())||0)+1);
   const r={kind:'summon-lifecycle',action:name,summon:summon(this.p),before:snapshot()};
   const stack=summonScopes.get(this.tid)||[];summonScopes.set(this.tid,stack);this.scope={action:name,object:this.p.toString(),generation:r.summon.generation};stack.push(this.scope);return r;
  });},onLeave(){guard(()=>{if(this.r){this.r.summonAfter=summon(this.p);this.r.after=snapshot();log(this.r);}});const stack=summonScopes.get(this.tid);if(stack&&this.scope){const i=stack.lastIndexOf(this.scope);if(i>=0)stack.splice(i,1);}}});
 }
 function flush(){if(events.length)send({type:'hr01-manual',events:events.splice(0)});}
 const timer=setInterval(flush,250),heartbeat=setInterval(()=>guard(()=>log({kind:'snapshot',...snapshot()})),2000);
 rpc.exports.manualstatus=()=>guard(()=>({seq,errors,...snapshot()}));
 rpc.exports.stop=()=>{clearInterval(timer);clearInterval(heartbeat);for(const l of listeners)l.detach();log({kind:'stopped'});flush();};
 log({kind:'started',...snapshot()});flush();return {installed:listeners.length,keys,summonHooks,scope:'HR01 contributor, HP and summon lifecycle observer; no gameplay writes; absence of a nested registration alone is not universal summon exclusion'};
}
