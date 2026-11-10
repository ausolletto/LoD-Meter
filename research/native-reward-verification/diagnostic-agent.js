// PREPARED ONLY. No application reward events, game calls, argument/return changes,
// gameplay writes, save access, or capture transport. Loaded only after user approval.
function installRewardDiagnostic(config) {
  const module=Process.getModuleByName('GameAssembly.dll');
  const listeners=[],scopes=new Map();let serial=0,rows=0,stopped=false;
  const os=Process.getModuleByName('kernel32.dll');
  const counter=new NativeFunction(os.getExportByName('QueryPerformanceCounter'),'bool',['pointer']);
  const frequency=new NativeFunction(os.getExportByName('QueryPerformanceFrequency'),'bool',['pointer']);
  const clockMemory=Memory.alloc(8);if(!frequency(clockMemory))throw Error('No monotonic clock');
  const hz=clockMemory.readS64().toString();
  const ticks=()=>{if(!counter(clockMemory))throw Error('Clock failure');return clockMemory.readS64().toString();};
  const i64=p=>int64(p.toString()).toString();
  const caller=p=>p.sub(module.base).toString();
  function stop(reason='duration-limit') {if(stopped)return;stopped=true;for(const l of listeners)l.detach();send({diagnostic:'stopped',reason,rows});}
  function emit(row){if(stopped)return;if(++rows>10000){stop('row-limit');return;}send({diagnostic:'reward-observation',ticks:ticks(),...row});}
  function guard(fn){return function(...args){if(stopped)return;try{return fn.apply(this,args);}catch(e){stop('observer-error: '+String(e));}};}
  function hook(rva,callbacks){const wrapped={};for(const [k,v] of Object.entries(callbacks))wrapped[k]=guard(v);listeners.push(Interceptor.attach(module.base.add(rva),wrapped));}
  const stack=t=>{if(!scopes.has(t))scopes.set(t,[]);return scopes.get(t);};
  function scopeHook(rva,resource){hook(rva,{
    onEnter(){this.scope={occurrenceId:config.sessionId+':'+(++serial),resource,threadId:this.threadId,entryTicks:ticks(),caller:caller(this.returnAddress),clamps:[],markers:[]};stack(this.threadId).push(this.scope);},
    onLeave(){const s=stack(this.threadId);if(s.pop()!==this.scope)throw Error('Scope mismatch');emit({phase:'scope-return',...this.scope,exitTicks:ticks()});}
  });}
  // Validate all prefixes before installing any listener. Existing instrumentation
  // at these sites makes preflight fail; it is never overwritten or detached.
  for(const target of config.targets){const actual=new Uint8Array(module.base.add(target.rva).readByteArray(target.prefix.length));if(target.prefix.some((v,i)=>actual[i]!==v))throw Error('Live prefix differs: '+target.rva);}
  try {
    hook(0x729710,{
      onEnter(args){const n=args[1].add(16).readS32();if(n<0||n>32)throw Error('Unexpected item ID length');const itemId=args[1].add(20).readUtf16String(n);this.row=(itemId==='1'||itemId==='2')?{occurrenceId:config.sessionId+':'+(++serial),resource:itemId==='1'?'gold':'diamonds',itemId,threadId:this.threadId,entryTicks:ticks(),caller:caller(this.returnAddress),requested:i64(args[2])}:null;},
      onLeave(value){if(this.row)emit({phase:'stackable-return',...this.row,accepted:i64(value),exitTicks:ticks()});}
    });
    scopeHook(0x57c100,'exp');scopeHook(0x7c9e00,'gold');
    hook(0x629720,{
      onEnter(args){const s=stack(this.threadId).at(-1),c=caller(this.returnAddress);this.scope=s&&((s.resource==='exp'&&c==='0x57c467')||(s.resource==='gold'&&c==='0x7ca004'))?s:null;if(this.scope)this.row={caller:c,current:i64(args[0]),requested:i64(args[1]),entryTicks:ticks()};},
      onLeave(value){if(this.scope)this.scope.clamps.push({...this.row,accepted:i64(value),exitTicks:ticks()});}
    });
    for(const [rva,resource,returnRva] of [[0x68d1d0,'exp','0x57c489'],[0x68d500,'gold','0x7ca055']])hook(rva,{
      onEnter(args){const s=stack(this.threadId).at(-1);if(s?.resource===resource&&caller(this.returnAddress)===returnRva)s.markers.push({caller:returnRva,postCommitTotal:i64(args[0]),ticks:ticks()});}
    });
    emit({phase:'started',frequency:hz,targets:config.targets.map(x=>x.rva),nativeTransactionIds:false,sourceVerified:false});
    setTimeout(()=>stop(),60000);
  } catch(e){stop('installation-failed');throw e;}
  return {stop};
}
