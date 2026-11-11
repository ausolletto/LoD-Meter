// Explicit research host only. Observational callbacks; Frida patches entrypoints
// for interception. Never writes game state or replaces game return values.
function preparePhase51(api,config){
 const {game,ap,classes,method,field,type,attach,life,heroId,now,emit}=api;
 let active=false,stopped=false,serial=0,evidenceCount=0;
 const stacks=new Map(),prepared=new Map();
 const stack=(map,id)=>{if(!map.has(id))map.set(id,[]);return map.get(id);};
 const rva=p=>p.sub(game.base).toString();
 const i64=p=>int64(p.toString()).toString();
 const identifier=()=>config.sessionId+':native:'+(++serial);
 const readString=p=>{if(p.isNull())return null;const n=p.add(16).readS32();if(n<0||n>256)throw Error('Invalid native string');return p.add(20).readUtf16String(n);};
 function fail(error){active=false;send({type:'phase51-fatal',error:String(error)});}
 function guard(fn){return function(...args){if(!active)return;try{return fn.apply(this,args);}catch(error){fail(error);}};}
 function push(map,id,value){const s=stack(map,id);if(s.length>=config.limits.maxDepth)throw Error('Native scope depth limit');s.push(value);return value;}
 function pop(map,id,value){if(stack(map,id).pop()!==value)throw Error('Native scope mismatch');}
 let extension;
 function record(e){if(++evidenceCount>config.limits.maxEvidence)throw Error('Native evidence limit');emit({kind:'capability',metric:'phase51_research_evidence',available:false,t:now(),nativeEvidence:extension?extension.decorate(e,Process.getCurrentThreadId()):e});}
 function record52(e){if(++evidenceCount>config.limits.maxEvidence)throw Error('Native evidence limit');emit({kind:'capability',metric:'phase52_research_evidence',available:false,t:now(),nativeEvidence52:e});}
 function checkBytes(){for(const g of [...config.methods.map(m=>({rva:m.rva,bytes:m.prefix})),...config.guards]){const bytes=Array.from(new Uint8Array(game.base.add(g.rva).readByteArray(g.bytes.length)));if(g.bytes.some((v,i)=>v!==bytes[i])){const evidence={type:'phase51-byte-check',phase:'before-install',rva:g.rva,expected:g.bytes,observed:bytes};send(evidence);throw Error('Native byte mismatch at '+g.rva+' expected='+JSON.stringify(g.bytes)+' observed='+JSON.stringify(bytes));}}}
 // Resolve and verify EVERY signature and guard before installing ANY listener.
 const returns=new NativeFunction(game.getExportByName('il2cpp_method_get_return_type'),'pointer',['pointer']);
 const fieldType=new NativeFunction(game.getExportByName('il2cpp_field_get_type'),'pointer',['pointer']);
 const resolved=new Map();
 for(const spec of config.methods){const m=method(spec.className,spec.name,spec.parameters);if(rva(m.address)!==spec.rva||m.static!==spec.isStatic||type(returns(m.m))!==spec.returns)throw Error('Native ABI mismatch: '+spec.className+'.'+spec.name);resolved.set(spec.className+'.'+spec.name,m);}
 for(const f of config.fields){const handle=ap.field(classes.get(f.className),Memory.allocUtf8String(f.name));if(handle.isNull()||field(f.className,f.name)!==f.offset||type(fieldType(handle))!==f.type)throw Error('Native field mismatch: '+f.name);}
 checkBytes();
 for(const raw of config.rawHooks||[]){if(!config.guards.some(g=>Number(g.rva)<=Number(raw.rva)&&Number(g.rva)+g.bytes.length>=Number(raw.rva)+raw.prefix.length))throw Error('Unguarded raw hook');resolved.set(raw.name,{address:game.base.add(raw.rva)});}
 const planned=[];let installationAttempted=false,installed=false;
 const hook=(name,callbacks)=>{const wrapped={};for(const [key,fn] of Object.entries(callbacks))wrapped[key]=guard(fn);planned.push({name,wrapped});};
 hook('CombatDamagePipeline.Commit',{
  onEnter(args){const p=args[0],critical=p.add(88).readU8();if(critical>1)throw Error('Invalid native crit boolean');this.f=push(prepared,this.threadId,{attackId:identifier(),target:p.readPointer().toString(),sourceOwner:heroId(p.add(8).readPointer()),critical:critical===1,caller:rva(this.returnAddress),entries:0,damageEvents:[]});},
  onLeave(){if(this.f){pop(prepared,this.threadId,this.f);for(const {frame,event} of this.f.damageEvents)emit(decorateDamage(frame,event));this.f.damageEvents=[];}}
 });
 function scope(name,kind,enter){hook(name,{onEnter(args){this.s=push(stacks,this.threadId,{kind,occurrenceId:identifier(),caller:rva(this.returnAddress),enteredAt:now(),clamps:[],markers:[],transforms:[],...enter?.call(this,args)});},onLeave(value){if(!this.s)return;pop(stacks,this.threadId,this.s);if(kind==='wrapper'||kind==='internal')return;const row={...this.s,returnedNormally:true,returnedAt:now()};if(kind==='stackable')row.accepted=i64(value);if(kind==='cow'){const result=value.toInt32()&255;if(result>1)throw Error('Invalid Cow boolean');row.handled=result===1;}record(row);}});}
 scope('BackpackManager.Add','wrapper',function(args){return {instance:args[0].toString(),item:readString(args[1]),requested:String(args[2].toInt32())};});
 scope('BackpackManager.AddInternal','internal',function(args){const w=stack(stacks,this.threadId).at(-1);return {instance:args[0].toString(),item:readString(args[1]),wrapper:w?.kind==='wrapper'&&w.instance===args[0].toString()&&w.item===readString(args[1])&&rva(this.returnAddress)==='0x729800'?{occurrenceId:w.occurrenceId,caller:w.caller}:null};});
 scope('BackpackManager.AddStackableItem','stackable',function(args){const parent=stack(stacks,this.threadId).at(-1),item=readString(args[1]);return {item,requested:i64(args[2]),chain:parent?.kind==='internal'&&parent.instance===args[0].toString()&&parent.item===item&&rva(this.returnAddress)==='0x7289ed'?parent.wrapper:null};});
 scope('CoinGrantUtil.FlushPendingCoinGoldInternal','deferred');
 scope('CoinDrop.GrantAndRecycle','pending',function(args){return {dropPointer:args[0].toString()};});
 scope('CowStageManager.TryStageCowCombatGold','cow',function(args){return {enemyPointer:args[0].toString(),requested:String(args[1].toInt32())};});
 hook('WarehouseData.AllowedGain',{
  onEnter(args){const s=stack(stacks,this.threadId).at(-1),caller=rva(this.returnAddress);if(s&&({stackable:'0x729792',deferred:'0x7ca004',pending:'0x7c7b8c'})[s.kind]===caller){this.s=s;this.row={caller,current:i64(args[0]),requested:i64(args[1])};}},
  onLeave(value){if(this.s){if(this.s.clamps.length)throw Error('Duplicate clamp in one terminal scope');this.s.clamps.push({...this.row,accepted:i64(value)});}}
 });
 hook('TalentRewardBonusRuntime.ApplyInboundGold',{
  onEnter(args){const s=stack(stacks,this.threadId).at(-1);if(s?.kind==='deferred'&&rva(this.returnAddress)==='0x7c9faf'){this.s=s;this.row={input:i64(args[0]),source:readString(args[1])};}},
  onLeave(value){if(this.s){if(this.s.transforms.length)throw Error('Duplicate inbound transform');this.s.transforms.push({...this.row,output:i64(value)});}}
 });
 hook('UIEventHandeler.CallGoldChangedEvent',{onEnter(args){const s=stack(stacks,this.threadId).at(-1);if(s?.kind==='deferred'&&rva(this.returnAddress)==='0x7ca055'){if(s.markers.length)throw Error('Duplicate Gold commit marker');s.markers.push({caller:'0x7ca055',postCommitTotal:i64(args[0]),t:now()});}}});
 function decorateDamage(frame,e){
  const p=frame.phase51;
  let supported=p.caller===config.normalCommitReturn&&p.target===frame.key&&p.entries===1&&!e.mechanicAllocations&&e.source!=='100007';
  if(supported&&p.sourceOwner&&e.ownerId&&p.sourceOwner!==e.ownerId)throw Error('PreparedHit/HP owner conflict');
  if(supported&&p.sourceOwner&&!e.ownerId)supported=false;
  if(supported&&typeof e.crit==='boolean'&&e.crit!==p.critical)throw Error('Conflicting native crit flags');
  return {...e,nativeCrit:{supported,route:supported?'normal':null,attackId:p.attackId,ownerId:e.ownerId??null,enemyLifeId:frame.life,critical:p.critical,threadId:frame.phase51Thread,caller:p.caller,hpEntries:p.entries,basis:'Pinned normal Commit return 0x54174e; same native target and HP lifetime; owner preserved from existing HP capture'}};
 }
 if(config.phase52)extension=preparePhase52({hook,identifier,readString,i64,rva,record52,heroId,now,config});
 let deadline;
 return {
  install(){if(installationAttempted||stopped)throw Error('Research installation cannot be repeated');installationAttempted=true;for(const {name,wrapped} of planned)attach(resolved.get(name),wrapped);installed=true;},
  enable(){if(stopped||!installed)throw Error('Research observer not installed or already stopped');active=true;deadline=setTimeout(()=>{active=false;send({type:'phase51-stop',reason:'duration-limit'});},config.limits.seconds*1000);},
  beginHp(frame){if(!active)return;const p=stack(prepared,Process.getCurrentThreadId()).at(-1);if(!p)return;frame.phase51=p;frame.phase51Thread=Process.getCurrentThreadId();p.entries++;},
  captureDamage(frame,event){
   if(!active||!frame.phase51){emit(event);return;}
   const p=frame.phase51,unsupported=e=>({...e,nativeCrit:{supported:false,reason:'Buffered HP evidence limit'}});
   if(p.overflow){emit(unsupported(event));return;}
   if(p.damageEvents.length>=config.limits.maxDepth){p.overflow=true;for(const row of p.damageEvents)emit(unsupported(row.event));p.damageEvents=[];emit(unsupported(event));emit({kind:'loss',count:1,note:'Buffered HP evidence limit; HP retained, crit scope invalid; stop required'});return;}
   p.damageEvents.push({frame,event});
  },
  stop(){if(stopped)return;active=false;stopped=true;clearTimeout(deadline);let open=extension?.openScopes()||0;for(const frames of prepared.values())for(const p of frames){open++;for(const {event} of p.damageEvents)emit({...event,nativeCrit:{supported:false,reason:'PreparedHit did not return before stop'}});p.damageEvents=[];}for(const frames of stacks.values())open+=frames.length;if(open)emit({kind:'loss',count:open,note:'Research stopped with open native scopes; accepted HP retained, unresolved commits excluded'});},
  summary(){return {researchOnly:true,methods:config.methods.length,byteRanges:config.guards.length,criticalRoutes:['normal call site 0x54174e only'],goldCoverage:'partial; Cow and deferred ownership unresolved'};}
 };
}
