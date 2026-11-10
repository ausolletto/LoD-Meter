function installComponentProbe(){
 if(PROBE_DISCOVERY){const catalog=[];for(const c of ['Component','GameObject']){const it=Memory.alloc(8);it.writePointer(ptr(0));for(;;){const m=ap.methods(classes.get(c),it);if(m.isNull())break;const name=ap.methodName(m).readUtf8String();if(!/Component|gameObject/.test(name))continue;catalog.push({class:c,name,rva:m.readPointer().sub(game.base).toString(),types:Array.from({length:ap.paramCount(m)},(_,i)=>type(ap.param(m,i)))});}}return {catalog};}
 const rows=[],errors=[],scopes=new Map(),sampled=new Map(),generations=new Map(),hooks=[];
 let seq=0;
 const push=e=>rows.push({seq:++seq,at:new Date().toISOString(),thread:Process.getCurrentThreadId(),scopes:(scopes.get(Process.getCurrentThreadId())||[]).map(x=>({...x})),...e});
 const guard=f=>{try{return f();}catch(e){errors.push(String(e));push({kind:'error',message:String(e)});return null;}};
 const invoke=api('runtime_invoke','pointer',['pointer','pointer','pointer','pointer']);
 const classType=api('class_get_type','pointer',['pointer']),typeObject=api('type_get_object','pointer',['pointer']);
 const arrayLength=api('array_length','uint64',['pointer']);
 const typeObjects=new Map(['Component','HeroStatSystem','HeroEquipStatResolver'].map(n=>[n,typeObject(classType(classes.get(n)))]));
 const gameObjectMethod=method('Component','get_gameObject',[]);
 const componentMethods={own:method('Component','GetComponents',['System.Type']),children:method('GameObject','GetComponentsInChildren',['System.Type','System.Boolean']),parents:method('Component','GetComponentsInParent',['System.Type','System.Boolean'])};
 const calls=Object.fromEntries(Object.entries(componentMethods).map(([k,m])=>[k,{class:'UnityEngine.'+m.className,name:m.name,types:m.types,rva:m.address.sub(game.base).toString()}]));
 calls.gameObject={class:'UnityEngine.Component',name:'get_gameObject',rva:gameObjectMethod.address.sub(game.base).toString()};
 function objectName(p){const c=ap.objectClass(p);return ap.namespace(c).readUtf8String()+'.'+ap.name(c).readUtf8String();}
 function components(p,where,what){
  const args=Memory.alloc(16),flag=Memory.alloc(1),exc=Memory.alloc(8);flag.writeU8(1);exc.writePointer(ptr(0));args.writePointer(typeObjects.get(what));args.add(8).writePointer(flag);
  let target=p;if(where==='children'){target=invoke(gameObjectMethod.m,p,ptr(0),exc);if(!exc.readPointer().isNull()||target.isNull())throw Error('get_gameObject failed');}
  const arr=invoke(componentMethods[where].m,target,args,exc);if(!exc.readPointer().isNull())throw Error('Component query threw '+where+'/'+what+' '+objectName(exc.readPointer()));
  if(arr.isNull())throw Error('Null component array '+where+'/'+what);
  const length=arrayLength(arr).toNumber();if(length>512)throw Error('Component array limit '+length);
  return Array.from({length},(_,i)=>{const v=arr.add(32+i*8).readPointer();return v.isNull()?{pointer:'0x0',type:null}:{pointer:v.toString(),type:objectName(v)};});
 }
 const staticGet=api('field_static_get_value','void',['pointer','pointer']);
 const keys=['hpFlat','hpPctPoints','mpFlat','mpPctPoints','dmgReducePctPoints','bossDmgReducePctPoints','meleeDmgReducePctPoints','rangedDmgReducePctPoints','onHitHpFlat','onHitMpFlat','onHitMpPctPoints','onHitGoldFlat'];
 function pools(){const f=ap.field(classes.get('CastleStatBonusManager'),Memory.allocUtf8String('<Instance>k__BackingField')),out=Memory.alloc(8);staticGet(f,out);const m=out.readPointer();if(m.isNull())return null;const bonus=off=>Object.fromEntries(keys.map((k,i)=>[k,m.add(off+i*4).readFloat()]));return {total:bonus(field('CastleStatBonusManager','_total')),equipment:bonus(field('CastleStatBonusManager','<EquipmentTotal>k__BackingField'))};}
 function identity(p){const source=p.add(field('SummonUnit','_sourceHero')).readPointer();return {object:p.toString(),generation:generations.get(p.toString())||0,summonId:text(p.add(field('SummonUnit','_summonId')).readPointer()),sourceHero:source.toString(),sourceHeroId:source.isNull()?null:text(source.add(field('HeroUnit','_cachedHeroId')).readPointer()),source};}
 function sample(p,stage){const s=identity(p),key=stage+':'+s.summonId;const count=sampled.get(key)||0;if(count>=3)return;sampled.set(key,count+1);const before=pools();
  const result={own:components(p,'own','Component'),heroStatSystem:{children:components(p,'children','HeroStatSystem'),parents:components(p,'parents','HeroStatSystem')},equipmentResolver:{children:components(p,'children','HeroEquipStatResolver'),parents:components(p,'parents','HeroEquipStatResolver')},sourceOwn:s.source.isNull()?[]:components(s.source,'own','Component'),positiveControls:s.source.isNull()?null:{heroChildren:components(s.source,'children','HeroStatSystem'),heroParents:components(s.source,'parents','HeroStatSystem'),resolverChildren:components(s.source,'children','HeroEquipStatResolver'),resolverParents:components(s.source,'parents','HeroEquipStatResolver')}};
  delete s.source;push({kind:'component-sample',stage,summon:s,components:result,poolsBefore:before,poolsAfter:pools()});
 }
 function caller(ctx,ret){const address=p=>{const m=Process.findModuleByAddress(p);return m?{module:m.name,rva:p.sub(m.base).toString()}:{address:p.toString()};};let call=null;try{const p=ret.sub(5),i=Instruction.parse(p);if(i.next.equals(ret)&&i.mnemonic==='call')call={rva:p.sub(game.base).toString(),asm:i.toString(),bytes:Array.from(new Uint8Array(p.readByteArray(i.size))),target:i.operands[0]?.type==='imm'?ptr(i.operands[0].value).sub(game.base).toString():null};}catch(_){}return {returnAddress:address(ret),call,stack:Thread.backtrace(ctx,Backtracer.ACCURATE).slice(0,12).map(address)};}
 function scopeHook(c,n,unitIndex,phase){const m=method(c,n);hooks.push({class:c,name:n,rva:m.address.sub(game.base).toString(),types:m.types});attach(m,{onEnter(a){this.tid=Process.getCurrentThreadId();this.p=unitIndex===null?null:a[unitIndex];this.frame={class:c,method:n,callId:++seq};this.before=guard(pools);this.caller=guard(()=>caller(this.context,this.returnAddress));const stack=scopes.get(this.tid)||[];scopes.set(this.tid,stack);stack.push(this.frame);if(c==='SummonUnit'&&n==='Init')generations.set(this.p.toString(),(generations.get(this.p.toString())||0)+1);},onLeave(){guard(()=>{if(this.p&&!this.p.isNull()&&phase)sample(this.p,phase);push({kind:'call',function:c+'.'+n,callId:this.frame.callId,caller:this.caller,before:this.before,after:pools(),summon:this.p&&!this.p.isNull()?(()=>{const s=identity(this.p);delete s.source;return s;})():null});});const stack=scopes.get(this.tid),i=stack.lastIndexOf(this.frame);if(i>=0)stack.splice(i,1);}});}
 scopeHook('ElementalSummonSpawnUtility','TrySpawnCombatSummon',null,null);
 scopeHook('ElementalSummonSpawnUtility','SpawnCombatSummonAt',null,null);
 scopeHook('SummonerStatResolver','SetupSummonUnit',0,null);
 scopeHook('SummonUnit','Init',0,'post-init');
 scopeHook('CombatSummonController','Init',5,'post-controller-init');
 if(classes.has('TreasureSkillFireGem30000031')){
  scopeHook('TreasureSkillFireGem30000031','OnBattleStarted',null,null);
  scopeHook('TreasureSkillFireGem30000031','ResetForNewBattle',null,null);
  scopeHook('ElementalSummonSpawnUtility','EnqueueOpeningSummons',null,null);
  scopeHook('ElementalSummonSpawnUtility','SpawnOpeningRequestImmediately',null,null);
  attach(method('ElementalSummonSpawnUtility','EnqueueOpeningSummons'),{onEnter(a){guard(()=>push({kind:'opening-summon-request',groupId:a[0].toInt32(),hardcodedSummonId:text(a[1]),displayName:text(a[2]),requestedCount:a[3].toInt32()}));}});
 }
 if(classes.has('TreasureManager')){
  const staticBool=(c,n)=>{const f=ap.field(classes.get(c),Memory.allocUtf8String(n)),p=Memory.alloc(8);staticGet(f,p);return p.readU8()!==0;};
  const managerState=p=>({pointer:p.toString(),initialized:p.add(field('TreasureManager','<IsInited>k__BackingField')).readU8()!==0,readOnlyQueryDepth:p.add(field('TreasureManager','_readOnlyQueryDepth')).readS32()});
  attach(method('TreasureManager','Equip'),{onEnter(a){this.p=a[0];this.slot=a[1].toInt32();this.id=a[2].toInt32();this.before=guard(()=>managerState(this.p));},onLeave(){guard(()=>push({kind:'treasure-equip',slotIndex:this.slot,treasureId:this.id,before:this.before,after:managerState(this.p),pools:pools()}));}});
  attach(method('TreasureManager','TryGetEquippedSlot'),{onEnter(a){this.id=a[1].toInt32();if(this.id===31){this.out=a[2];this.state=guard(()=>managerState(a[0]));}},onLeave(r){if(this.id===31)guard(()=>{const equipped=(r.toInt32()&255)!==0;push({kind:'treasure-equipped-check',treasureId:31,equipped,slotIndex:equipped?this.out.readS32():null,manager:this.state});});}});
  attach(method('TreasureSkillFireGem30000031','OnBattleStarted'),{onEnter(){guard(()=>push({kind:'flame-battle-gates',spawnedThisBattle:staticBool('TreasureSkillFireGem30000031','_spawnedThisBattle'),spawnInProgress:staticBool('TreasureSkillFireGem30000031','_spawnInProgress'),inWave:staticBool('WaveSpawner','InWave')}));}});
 }
 const disable=method('SummonUnit','OnDisable');attach(disable,{onEnter(a){guard(()=>sample(a[0],'pre-disable'));}});
 for(const name of ['SetContributor','SetEquipmentContributor','RemoveContributor'])attach(method('CastleStatBonusManager',name),{onEnter(a){this.r=guard(()=>({kind:'contributor',action:name,key:a[1].toInt32(),before:pools(),caller:caller(this.context,this.returnAddress)}));},onLeave(){guard(()=>{if(!this.r)return;this.r.after=pools();if(JSON.stringify(this.r.before)!==JSON.stringify(this.r.after)||(scopes.get(Process.getCurrentThreadId())||[]).length)push(this.r);});}});
 attach(method('HeroStatSystem','PushCastleHpBonus'),{onEnter(a){guard(()=>{const p=a[0],hb=p.add(field('HeroStatSystem','_hb')).readPointer();push({kind:'hero-castle-push',object:p.toString(),heroId:hb.isNull()?null:text(hb.add(field('HeroBase','heroId')).readPointer()),preview:p.add(field('HeroStatSystem','_isPanelPreview')).readU8()!==0,caller:caller(this.context,this.returnAddress)});});}});
 rpc.exports.result=()=>({rows,errors,hooks,componentQueries:calls});
 rpc.exports.drain=()=>({rows:rows.splice(0),errors:errors.slice(),hooks,componentQueries:calls});
 rpc.exports.stop=()=>{for(const l of listeners)l.detach();};
 return {hooks,componentQueries:calls,scope:'HR01 only; passive hooks and read-only Unity component queries on game callback thread.'};
}
