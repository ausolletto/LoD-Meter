'use strict';
// Isolated research adapter. Nothing imports this from production capture.
// No writes to game objects, return-value replacements, targeting or saves.
const game=Process.getModuleByName('GameAssembly.dll');
const api=(n,r,a)=>new NativeFunction(game.getExportByName('il2cpp_'+n),r,a);
const ap={domain:api('domain_get','pointer',[]),attach:api('thread_attach','pointer',['pointer']),assemblies:api('domain_get_assemblies','pointer',['pointer','pointer']),image:api('assembly_get_image','pointer',['pointer']),count:api('image_get_class_count','uint64',['pointer']),klass:api('image_get_class','pointer',['pointer','uint']),name:api('class_get_name','pointer',['pointer']),namespace:api('class_get_namespace','pointer',['pointer']),methods:api('class_get_methods','pointer',['pointer','pointer']),methodName:api('method_get_name','pointer',['pointer']),paramCount:api('method_get_param_count','uint',['pointer']),param:api('method_get_param','pointer',['pointer','uint']),returns:api('method_get_return_type','pointer',['pointer']),typeName:api('type_get_name','pointer',['pointer']),free:api('free','void',['pointer']),flags:api('method_get_flags','uint',['pointer','pointer']),field:api('class_get_field_from_name','pointer',['pointer','pointer']),offset:api('field_get_offset','int',['pointer']),fieldType:api('field_get_type','pointer',['pointer']),stringLength:api('string_length','int',['pointer']),stringChars:api('string_chars','pointer',['pointer']),objectClass:api('object_get_class','pointer',['pointer']),assignable:api('class_is_assignable_from','bool',['pointer','pointer'])};
const clock=new NativeFunction(Process.getModuleByName('kernel32.dll').getExportByName('GetTickCount64'),'uint64',[]);
const now=()=>clock().toNumber()/1000;
const classes=new Map(),methods=new Map(),fields=new Map(),listeners=[],generations=new Map(),hits=new CoreHitScopes(64);
let active=false,started=false,stopped=false,faulted=false,stopError=null,sequence=0,queue=[],timer=null;
const type=t=>{const p=ap.typeName(t);try{return p.readUtf8String();}finally{ap.free(p);}};
function text(p){if(!p||p.isNull())return null;const n=ap.stringLength(p);if(n<0||n>256)throw Error('Invalid native identity string');return ap.stringChars(p).readUtf16String(n);}
function flush(){while(queue.length)send({type:'events',events:queue.splice(0,500)});}
function fail(error){if(faulted)return;faulted=true;active=false;send({type:'core-dps-fatal',error:String(error?.stack??error).slice(0,2048)});flush();}
function safe(fn){try{return fn();}catch(error){fail(error);return null;}}
function emit(event){if(sequence>=150000)throw Error('Core research event limit');if(queue.length>=2000)throw Error('Native event queue limit');queue.push({id:'core:'+String(++sequence),t:now(),...event});}
function field(c,n){const key=c+'.'+n;if(!fields.has(key))throw Error('Unverified field '+key);return fields.get(key);}
function method(c,n){const key=c+'.'+n;if(!methods.has(key))throw Error('Unverified method '+key);return methods.get(key);}
function getter(c,n,r){const m=method(c,n);if(m.contract.parameters.length)throw Error('Getter has arguments');const fn=new NativeFunction(m.address,r,m.contract.static?['pointer']:['pointer','pointer']);return object=>m.contract.static?fn(m.info):fn(object,m.info);}
function validate(){
  if(Process.arch!=='x64'||Process.platform!=='windows'||Process.pointerSize!==8)throw Error('Windows x64 only');
  ap.attach(ap.domain());const count=Memory.alloc(8);count.writeU64(0);const assemblies=ap.assemblies(ap.domain(),count);
  const needed=new Set([...CORE_DPS_CONTRACT.methods,...CORE_DPS_CONTRACT.fields].map(m=>m.className));
  for(let i=0;i<count.readU64().toNumber();i++){const image=ap.image(assemblies.add(i*8).readPointer());for(let j=0;j<ap.count(image).toNumber();j++){const c=ap.klass(image,j),name=ap.name(c).readUtf8String();if(needed.has(name)&&ap.namespace(c).readUtf8String()===''){if(classes.has(name))throw Error('Ambiguous class '+name);classes.set(name,c);}}}
  for(const contract of CORE_DPS_CONTRACT.methods){
    const cls=classes.get(contract.className);if(!cls)throw Error('Missing class '+contract.className);
    const it=Memory.alloc(8);it.writePointer(ptr(0));const matches=[];
    for(;;){const info=ap.methods(cls,it);if(info.isNull())break;if(ap.methodName(info).readUtf8String()!==contract.name)continue;
      const parameters=[];for(let i=0;i<ap.paramCount(info);i++)parameters.push(type(ap.param(info,i)));
      if(JSON.stringify(parameters)!==JSON.stringify(contract.parameters))continue;
      if(type(ap.returns(info))!==contract.returns||((ap.flags(info,ptr(0))&16)!==0)!==contract.static)throw Error('Method ABI mismatch '+contract.name);
      const address=info.readPointer();if(!address.equals(game.base.add(Number(contract.rva))))throw Error('Method address mismatch '+contract.name);
      const bytes=Array.from(new Uint8Array(address.readByteArray(contract.bytes.length)));if(JSON.stringify(bytes)!==JSON.stringify(contract.bytes))throw Error('Native byte mismatch '+contract.name);
      matches.push({info,address,contract});
    }
    if(matches.length!==1)throw Error('Missing or ambiguous method '+contract.className+'.'+contract.name);
    methods.set(contract.className+'.'+contract.name,matches[0]);
  }
  for(const expected of CORE_DPS_CONTRACT.fields){
    const cls=classes.get(expected.className);if(!cls)throw Error('Missing field class');
    const f=ap.field(cls,Memory.allocUtf8String(expected.name));if(f.isNull()||ap.offset(f)!==expected.offset||type(ap.fieldType(f))!==expected.type)throw Error('Field ABI mismatch '+expected.className+'.'+expected.name);
    fields.set(expected.className+'.'+expected.name,expected.offset);
  }
  if(CORE_DPS_CONTRACT.fields.find(f=>f.name==='_currentHp')?.type!=='System.Double')throw Error('Current build HP must be Double');
}
let ownerGetter,cachedGetter,currentAttacker,currentElement,isNormal,isDirect;
function owner(p){
  const evidence={nativePointer:p?.toString()??null,className:null,namespace:null,statOwnerHeroId:null,cachedHeroId:null,ownerId:null,mapping:'null-pointer',originalSourceProven:false,rewardOwnershipProven:false};
  if(!p||p.isNull())return evidence;
  const klass=ap.objectClass(p);evidence.className=ap.name(klass).readUtf8String();evidence.namespace=ap.namespace(klass).readUtf8String();
  if(!ap.assignable(classes.get('HeroUnit'),klass)){evidence.mapping='non-hero';return evidence;}
  evidence.statOwnerHeroId=text(ownerGetter(p));evidence.cachedHeroId=text(cachedGetter(p));
  const id=evidence.statOwnerHeroId||evidence.cachedHeroId;
  evidence.ownerId=id&&/^\d+$/.test(id)?id:null;
  evidence.mapping=evidence.ownerId?(evidence.statOwnerHeroId?'stat-owner':'cached-hero-fallback'):'unresolved-id';
  return evidence;
}
function hpPair(p){return {main:p.add(field('SimpleEnemy','_currentHp')).readDouble(),remainder:p.add(field('SimpleEnemy','_healthRemainder')).readDouble()};}
function lifetime(p){return p.toString()+':'+p.add(field('SimpleEnemy','_spawnSerial')).readS32()+':'+(generations.get(p.toString())??0);}
function hook(c,n,callbacks){listeners.push(Interceptor.attach(method(c,n).address,callbacks));}
function stop(){
  if(stopped){if(stopError)throw Error(stopError);return !faulted;}stopped=true;active=false;if(timer!==null)clearInterval(timer);
  const errors=[];if(hits.openCount())errors.push('Open HP scopes at stop: '+hits.openCount());
  errors.push(...detachCoreListeners(listeners,()=>Interceptor.flush()));
  try{emit({kind:'capability',metric:'capture',available:false});flush();}catch(error){errors.push(String(error));}
  if(faulted)errors.push('Prior native observation failure');if(errors.length){stopError=errors.join('; ');throw Error(stopError);}return true;
}
function start(){
  if(started||stopped)throw Error('Core research agent cannot restart');started=true;
  // Every ABI/field/address/byte check completes before the first interceptor.
  validate();ownerGetter=getter('HeroUnit','get_StatOwnerHeroId','pointer');cachedGetter=getter('HeroUnit','get_CachedHeroId','pointer');currentAttacker=getter('CombatSkillDamageDebug','get_CurrentAttacker','pointer');currentElement=getter('CombatSkillDamageDebug','get_CurrentElement','pointer');isNormal=getter('CombatSkillDamageDebug','get_IsNormalAttack','bool');isDirect=getter('CombatSkillDamageDebug','get_IsDirectAttack','bool');
  try{
    hook('SimpleEnemy','ProcessIncomingDamageHit',{onEnter(args){if(!active)return;this.hit=safe(()=>{const p=args[0],ownerEvidence=owner(currentAttacker()),scope=hits.enter(Process.getCurrentThreadId(),p.toString(),lifetime(p),hpPair(p),ownerEvidence.ownerId);return {p,scope,ownerEvidence,t:now(),element:text(currentElement())||'unknown',source:isNormal()?'normal':isDirect()?'direct':'unknown'};});},onLeave(){if(!this.hit)return;safe(()=>{const {p,scope}=this.hit,result=hits.leave(scope,lifetime(p),hpPair(p));if(result.hpIncreased||result.nestedExceedsDelta)emit({kind:'loss',count:1,note:'HP change cannot be fully reconciled: healing or nested loss exceeds enclosing delta',coreHp:{before:result.before,after:result.after}});if(result.amount>0)emit({kind:'damage',actual:true,amount:result.amount,ownerId:result.ownerId,ownerBasis:result.ownerId?'CurrentAttacker mapped through '+(this.hit.ownerEvidence.mapping==='stat-owner'?'StatOwnerHeroId':'CachedHeroId')+'; original source unverified':null,attributionReason:result.ownerId?null:'No verified core attacker; optional source scopes disabled',enemyLifeId:result.lifetime,element:this.hit.element,source:this.hit.source,basis:'observed compensated Double HP removed; exact pair difference and nested same-target losses excluded',amountPrecision:result.amountPrecision,coreHit:{id:result.id,parent:result.parent,thread:result.thread,before:result.before,after:result.after,inclusiveBinaryUnits:result.inclusiveUnits.toString(),childrenBinaryUnits:result.childrenUnits.toString(),amountBinaryUnits:result.amountUnits.toString(),binaryUnitExponent:-1074,attackerEvidence:{...this.hit.ownerEvidence,observedAt:'ProcessIncomingDamageHit.onEnter'}},t:this.hit.t});});}});
    hook('SimpleEnemy','OnEnable',{onEnter(args){if(!active)return;this.p=args[0];},onLeave(){if(!this.p)return;safe(()=>{const key=this.p.toString();if(!generations.has(key)&&generations.size>=100000)throw Error('Enemy lifetime limit');generations.set(key,(generations.get(key)??0)+1);});}});
    hook('SimpleEnemy','Die',{onEnter(args){if(!active)return;this.death=safe(()=>({p:args[0],dead:args[0].add(field('SimpleEnemy','<IsDead>k__BackingField')).readU8()!==0,life:lifetime(args[0])}));},onLeave(){if(!this.death)return;safe(()=>{const s=this.death;if(s.life!==lifetime(s.p))throw Error('Enemy lifetime changed during death');if(s.dead||s.p.add(field('SimpleEnemy','<IsDead>k__BackingField')).readU8()===0)return;const lethalAttackerEvidence=owner(s.p.add(field('SimpleEnemy','_lethalDamageAttacker')).readPointer());emit({kind:'death',enemyLifeId:s.life,ownerId:lethalAttackerEvidence.ownerId,creditConfirmed:!!lethalAttackerEvidence.ownerId,creditBasis:'native lethal-attacker pointer mapped through StatOwnerHeroId or cached fallback; original source unverified',rewardCreditVerified:false,coreDeath:{lethalAttackerEvidence,observedAt:'Die.onLeave'}});});}});
    active=true;for(const metric of ['damage','kills','kill_credit','capture'])emit({kind:'capability',metric,available:true});
    for(const metric of ['critical_hits','proc_checks','hp_recovery','mp_recovery','reward_gold','reward_diamonds','reward_exp'])emit({kind:'capability',metric,available:false});
    flush();timer=setInterval(()=>safe(()=>{if(active)emit({kind:'capability',metric:'capture',available:true});flush();}),250);
    return {researchOnly:true,productionEnabled:false,attached:listeners.length,hpType:'System.Double',critCoverage:'unavailable',optionalSourceScopes:'disabled',nativeContract:CORE_DPS_CONTRACT.buildId};
  }catch(error){try{stop();}catch(cleanup){error.message+='; partial-install cleanup: '+cleanup.message;}throw error;}
}
rpc.exports={start,stop};
