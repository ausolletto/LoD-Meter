// REVIEW PROPOSAL ONLY. Importing or creating this module never installs hooks.
// No Frida import, game lookup, launcher, native invocation, or automatic activation.
export const TELEMETRY_SCHEMA = 'hr02.native-stages.v1';

export function float32(bits) {
  if (!Number.isInteger(bits) || bits < 0 || bits > 0xffffffff) throw Error('Expected uint32 float bits');
  const buffer = new ArrayBuffer(4), view = new DataView(buffer);
  view.setUint32(0, bits, true);
  const value = view.getFloat32(0, true);
  return {bits:'0x'+bits.toString(16).padStart(8,'0'), value:Number.isFinite(value)?value:null,
    special:Number.isNaN(value)?'nan':value===Infinity?'+infinity':value===-Infinity?'-infinity':Object.is(value,-0)?'-zero':null};
}

export function createHr02Telemetry(adapter, plan, config = {}) {
  let state='inert', sequence=0, serial=0, readErrors=0, transportDrops=0, stackErrors=0;
  const threads=new Map(), listeners=[];
  const stackFor=id=>{if(!threads.has(id))threads.set(id,[]);return threads.get(id);};
  const nearest=(stack,kind)=>stack.findLast(f=>f.kind===kind);
  const stats=()=>({state,sequence,readErrors,transportDrops,stackErrors,openFrames:[...threads.values()].reduce((n,s)=>n+s.length,0)});
  const isNull=p=>p===null||adapter.isNullPointer(p);
  const pointerText=p=>isNull(p)?null:adapter.pointerText(p);
  function publish(payload) {
    const row={schema:TELEMETRY_SCHEMA,captureSessionId:config.captureSessionId,sequence:++sequence,
      captureReady:state==='ready',coverage:'partial',independentDps:false,optimizerEligible:false,...payload};
    // Sink must copy synchronously and return true only when accepted. Never swallow loss.
    try {if(adapter.emit(row)!==true)transportDrops++;} catch {transportDrops++;}
    return row;
  }
  function context(inv) {
    // Adapter is memory-only and must return explicit missing fields with provenance.
    return adapter.readDebugContext(inv);
  }
  function target(p) {
    if(isNull(p))return null;
    const t=adapter.describeTarget(p);
    if(!t||typeof t.enemyLifeId!=='string'||!t.enemyLifeId||!Number.isInteger(t.spawnSerial)||t.spawnSerial<0||
      !Number.isInteger(t.targetInstanceId)||!t.hp||typeof t.hp.bits!=='number')throw Error('Invalid target snapshot');
    return {...t,targetPointer:adapter.pointerText(p),hp:float32(t.hp.bits)};
  }
  function read(inv, spec) {
    if(spec.kind==='xmm')return float32(adapter.xmmU32(inv,spec.reg));
    if(spec.kind==='regU32'){const value=adapter.regU32(inv,spec.reg);return spec.mask===undefined?value:value&spec.mask;}
    if(spec.kind==='regPointer')return pointerText(adapter.regPointer(inv,spec.reg));
    const p=adapter.regPointer(inv,spec.reg),offset=spec.offset??0;
    if(isNull(p))throw Error('Null base for '+spec.name);
    if(spec.kind==='f32')return float32(adapter.readU32(p,offset));
    if(spec.kind==='u32')return adapter.readU32(p,offset);
    if(spec.kind==='u8')return adapter.readU8(p,offset);
    if(spec.kind==='pointer')return pointerText(adapter.readPointer(p,offset));
    if(spec.kind==='bytes')return adapter.readBytesHex(p,offset,spec.length);
    throw Error('Unknown read recipe '+spec.kind);
  }
  function prepared(p) {
    const pointer=offset=>pointerText(adapter.readPointer(p,offset));
    const bits=offset=>float32(adapter.readU32(p,offset));
    const label=adapter.readPointer(p,0x18),element=adapter.readPointer(p,0x20);
    return {target:pointer(0),source:pointer(8),damage:bits(0x10),labelPointer:pointer(0x18),elementPointer:pointer(0x20),
      label:isNull(label)?null:adapter.readManagedString(label),element:isNull(element)?null:adapter.readManagedString(element),
      formulaRaw:adapter.readBytesHex(p,0x28,0x30),
      critical:adapter.readU8(p,0x58)!==0,useTint:adapter.readU8(p,0x59)!==0,showNumbers:adapter.readU8(p,0x5a)!==0,
      direct:adapter.readU8(p,0x5b)!==0,normal:adapter.readU8(p,0x5c)!==0,equipmentApplied:adapter.readU8(p,0x5d)!==0,
      enemyDamageApi:adapter.readU8(p,0x5e)!==0,reportSkillDamage:adapter.readU8(p,0x5f)!==0,
      tintRaw:adapter.readBytesHex(p,0x60,16)};
  }
  function header(inv, frame) {
    const stack=stackFor(inv.threadId),hit=frame?.kind==='hit'?frame:nearest(stack,'hit');
    const commit=frame?.kind==='commit'?frame:nearest(stack,'commit');
    return {threadId:inv.threadId,commitId:commit?.id??null,parentCommitId:commit?.parentCommitId??null,
      hitId:hit?.id??null,parentHitId:hit?.parentHitId??null,
      stageInvocationId:frame?.id??null,parentStageInvocationId:frame?.parentStageInvocationId??null,
      target:frame?.target??hit?.target??null,targetBasis:frame?.target?'argument':'enclosing-hit-or-unknown'};
  }
  function taint(stack) {for(const f of stack)if(f.kind==='hit')f.tainted=true;}
  function failure(inv,site,error) {
    readErrors++;taint(stackFor(inv.threadId));
    publish({...header(inv),phase:'observer-error',siteId:site.id,siteRva:site.rva,error:String(error),readErrors});
  }
  function snapshot(inv,site) {
    const values={},missing=[];
    for(const spec of site.reads??[]){try{values[spec.name]=read(inv,spec);}catch(e){missing.push(spec.name);failure(inv,site,e);}}
    let debugContext=null;
    try{debugContext=context(inv);}catch(e){missing.push('debugContext');failure(inv,site,e);}
    return {values,missing,debugContext};
  }
  function enter(inv,site) {
    if(state!=='ready')return null; // ready barrier deliberately excludes installation-window hits.
    const stack=stackFor(inv.threadId),parentHit=nearest(stack,'hit'),parentCommit=nearest(stack,'commit');
    if(site.kind==='stage'&&!parentHit)return null;
    const frame={id:config.captureSessionId+':'+inv.threadId+':'+(++serial),kind:site.kind,site,
      parentHitId:parentHit?.id??null,parentCommitId:parentCommit?.id??null,
      parentStageInvocationId:stack.at(-1)?.id??null,p:null,target:null,children:0,tainted:false};
    // Push first: a failed entry read still has a matched exit and taints its ancestors.
    stack.push(frame);
    try {
      if(site.kind==='commit'){
        frame.preparedPointer=adapter.regPointer(inv,'rcx');
        frame.p=adapter.readPointer(frame.preparedPointer,0);frame.prepared=prepared(frame.preparedPointer);
        // Prepared target is IDamageable: do not cast arbitrary targets to SimpleEnemy.
        if(!isNull(frame.p)&&adapter.isSimpleEnemy(frame.p))frame.target=target(frame.p);
      } else if(site.targetReg){frame.p=adapter.regPointer(inv,site.targetReg);frame.target=target(frame.p);}
      if(site.kind==='hit'&&!frame.target)throw Error('Missing Process target');
      if(site.kind==='hit')for(const [tid,other] of threads)if(tid!==inv.threadId){
        for(const f of other)if(f.kind==='hit'&&f.target?.enemyLifeId===frame.target.enemyLifeId){
          f.tainted=true;frame.tainted=true;
          publish({...header(inv,frame),phase:'concurrent-target',otherHitId:f.id,
            reason:'Cross-thread overlapping HP spans cannot be exclusively attributed'});
        }
      }
      frame.returnAddressRva=adapter.returnAddressRva(inv);
      frame.entry=snapshot(inv,site);
      publish({...header(inv,frame),phase:'enter',function:site.function,siteId:site.id,siteRva:site.rva,
        returnAddressRva:frame.returnAddressRva,prepared:frame.prepared??null,...frame.entry});
    } catch(e){frame.tainted=true;failure(inv,site,e);publish({...header(inv,frame),phase:'enter',siteId:site.id,incomplete:true});}
    return frame;
  }
  function leave(inv,frame) {
    if(!frame)return;
    const stack=stackFor(inv.threadId),index=stack.lastIndexOf(frame);
    if(index<0){stackErrors++;taint(stack);publish({...header(inv),phase:'stack-error',error:'Unknown exit',frameId:frame.id});return;}
    if(index!==stack.length-1){stackErrors++;taint(stack);frame.tainted=true;}
    let after=null,result=null,debugContext=null,loss=null;
    try{
      if(frame.p&&frame.target)after=target(frame.p);
      if(frame.site.result)result=read(inv,frame.site.result);
      debugContext=context(inv);
      if(frame.kind==='hit'){
        if(after?.enemyLifeId!==frame.target?.enemyLifeId){frame.tainted=true;taint(stack);}
        const before=frame.target?.hp.value,end=after?.hp.value;
        if(!Number.isFinite(before)||!Number.isFinite(end)){frame.tainted=true;taint(stack);}
        const inclusive=frame.tainted?null:Math.max(0,Math.max(0,before)-Math.max(0,end));
        const exclusive=inclusive===null?null:Math.max(0,inclusive-frame.children);
        loss={inclusive,childrenInclusive:frame.children,exclusive,valid:!frame.tainted,
          basis:'observed HP delta only; not independent damage prediction'};
        // Charge a child-inclusive loss once to the nearest same-lifetime ancestor.
        const ancestor=stack.slice(0,index).findLast(f=>f.kind==='hit'&&f.target?.enemyLifeId===frame.target?.enemyLifeId);
        if(ancestor){if(inclusive===null)ancestor.tainted=true;else ancestor.children+=inclusive;}
      }
    }catch(e){frame.tainted=true;failure(inv,frame.site,e);loss=frame.kind==='hit'?{valid:false,inclusive:null,exclusive:null}:null;}
    publish({...header(inv,frame),phase:'exit',siteId:frame.site.id,function:frame.site.function,
      returnAddressRva:frame.returnAddressRva??null,after,result,debugContext,loss,incomplete:frame.tainted});
    stack.splice(index,1);
  }
  function point(inv,site) {
    if(state!=='ready')return;
    const stack=stackFor(inv.threadId),owner=stack.findLast(f=>f.site.function===site.ownerFunction);
    if(site.ownerFunction!=='CombatDamagePipeline.Commit'&&!nearest(stack,'hit'))return;
    if(!owner){publish({...header(inv),phase:'orphan-site',siteId:site.id,siteRva:site.rva});return;}
    publish({...header(inv,owner),phase:'point',siteId:site.id,siteRva:site.rva,
      observation:'site-executed; absence is not a proven skipped branch',...snapshot(inv,site)});
  }
  function preflight() {
    if(config.enabled!==true||config.reviewed!==true||config.hr01Inactive!==true||config.allowPartial!==true)
      throw Error('Disabled: explicit reviewed partial-capture activation and HR01 inactivity are required');
    if(!config.captureSessionId||!config.reviewReference)throw Error('Capture ID and review reference required');
    const a=adapter.attestation;
    if(!a||a.platform!=='windows-x64'||a.scalarXmmReaderVerified!==true||a.memoryOnlyReaders!==true||
      a.pointContextVerified!==true||a.lifecycleVerified!==true||a.instrumentationPreservesState!==true||
      a.siteCoexistenceVerified!==true)throw Error('Unverified observer adapter');
    for(const [name,expected]of Object.entries(plan.buildHashes))if(a.buildHashes?.[name]!==expected)throw Error('Build mismatch: '+name);
    if(!a.evidenceReference||!a.observerSourceHash||!a.configHashes||!Object.keys(a.configHashes).length)
      throw Error('Missing adapter/config provenance');
    if(plan.schema!==TELEMETRY_SCHEMA||plan.activationDefault!==false)throw Error('Invalid plan');
    const seen=new Set();
    for(const site of plan.sites){
      if(seen.has(site.rva))throw Error('Duplicate native site');seen.add(site.rva);
      if(!site.expectedBytes?.length||adapter.bytesAtRva(site.rva,site.expectedBytes.length).join(',')!==site.expectedBytes.join(','))
        throw Error('Native bytes differ at '+site.rva);
    }
  }
  function install() {
    if(state!=='inert')throw Error('Install already attempted');
    preflight();state='installing';
    try{
      for(const site of plan.sites){
        // adapter.attach is invoked ONLY by this explicit method after all guards pass.
        const callbacks=site.kind==='point'?{onEnter(){point(this,site);}}:
          {onEnter(){this.hr02Frame=enter(this,site);},onLeave(){leave(this,this.hr02Frame);}};
        listeners.push(adapter.attach(site.rva,callbacks));
      }
      state='ready';publish({phase:'capture-ready',coverage:'partial',blockers:plan.blockers,
        siteCount:plan.sites.length,attestation:adapter.attestation,reviewReference:config.reviewReference});
    }catch(e){
      state='failed';
      for(const l of listeners.splice(0).reverse()){try{l.detach();}catch{stackErrors++;}}
      publish({phase:'install-failed',error:String(e)});throw e;
    }
  }
  function checkpoint() {publish({phase:'observer-status',...stats()});return stats();}
  function dispose() {
    // Never silently discard in-flight hits or detach listeners owned by another observer.
    if(stats().openFrames)throw Error('Cannot dispose with open frames');
    state='stopped';for(const l of listeners.splice(0).reverse())l.detach();checkpoint();
  }
  return {install,checkpoint,dispose,stats};
}
