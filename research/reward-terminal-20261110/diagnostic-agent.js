// Authorized temporary observation only. No argument, return or game-data changes.
const guards=GUARD_BYTES;
let listeners=[],sequence=0,count=0,limited=false;
const stacks=new Map();
function str(p){if(p.isNull())return null;const n=p.add(16).readS32();return n>=0&&n<=64?p.add(20).readUtf16String(n):null;}
function integer(p){return new Int64(p.toString()).toString();}
function emit(data){if(count++<1000)send(data);else limited=true;}
function top(t){return stacks.get(t)?.at(-1);}
const g=Process.getModuleByName('GameAssembly.dll');
function wrap(rva,kind){listeners.push(Interceptor.attach(g.base.add(rva),{onEnter(){this.t=this.threadId;const stack=stacks.get(this.t)||[];stack.push({kind,occurrence:++sequence,thread:this.t});stacks.set(this.t,stack);},onLeave(){stacks.get(this.t)?.pop();}}));}
function point(rva,fn){listeners.push(Interceptor.attach(g.base.add(rva),{onEnter(){try{fn(this.context,top(this.threadId));}catch(e){emit({kind:'diagnostic-error',message:String(e)});}}}));}
rpc.exports.start=function(){if(listeners.length)throw Error('Already started');for(const v of guards){const b=[...new Uint8Array(g.base.add(v.rva).readByteArray(v.bytes.length))];if(JSON.stringify(b)!==JSON.stringify(v.bytes))throw Error('Native byte mismatch at '+v.rva);}
try{wrap('0x57c100','exp');wrap('0x7c9e00','gold-batch');
listeners.push(Interceptor.attach(g.base.add('0x729710'),{onEnter(args){this.item=str(args[1]);this.requested=integer(args[2]);this.occurrence=++sequence;this.caller=this.returnAddress.sub(g.base).toString();this.thread=this.threadId;},onLeave(ret){if(this.item==='1'||this.item==='2')emit({kind:'stackable-return',occurrence:this.occurrence,thread:this.thread,itemId:this.item,requested:this.requested,accepted:integer(ret),caller:this.caller});}}));
point('0x57c472',(c,s)=>{if(s?.kind!=='exp')return;emit({kind:'exp-commit',occurrence:s.occurrence,thread:s.thread,accepted:integer(c.rax),writeVerified:c.rdi.add(24).readS64().toString()===integer(c.rdx),pool:'CastleData.castleExp'});});
point('0x7ca004',(c,s)=>{if(s?.kind==='gold-batch')s.accepted=integer(c.rax);});
point('0x7ca039',(c,s)=>{if(s?.kind==='gold-batch')emit({kind:'gold-batch-setter-return',occurrence:s.occurrence,thread:s.thread,accepted:s.accepted,itemIdBasis:'static Gold literal at setter call; live string not sampled'});});
return {hooks:listeners.length,module:g.name};}catch(e){for(const l of listeners)l.detach();listeners=[];throw e;}};
rpc.exports.stop=function(){for(const l of listeners)l.detach();listeners=[];return {messages:count,truncated:limited};};
