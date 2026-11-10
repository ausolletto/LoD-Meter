import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
export const originalAgentSha256='2efde4c33632471c4cd0775ac1685765f4f9116f35172865a461be9830ff70a7';
const replaceOnce=(s,from,to)=>{if(s.split(from).length!==2)throw Error('Research integration anchor changed: '+from);return s.replace(from,to);};
export function buildResearchBundle(root,config){
 const file=path.join(root,'live-agent.js'),bytes=fs.readFileSync(file);
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==originalAgentSha256)throw Error('Production agent changed; research integration must be reviewed');
 let source=bytes.toString('utf8');
 source=replaceOnce(source,'function attach(m,callbacks){listeners.push(Interceptor.attach(m.address,callbacks));}',"const researchAddresses=new Set();function attach(m,callbacks){const key=m.address.toString();if(researchAddresses.has(key))throw Error('Overlapping owned interceptor at '+key);const listener=Interceptor.attach(m.address,callbacks);researchAddresses.add(key);listeners.push(listener);}");
 source=replaceOnce(source,"const classes=new Map()",`for(const name of ${JSON.stringify([...new Set([...config.methods.map(m=>m.className),...config.fields.map(f=>f.className)])])})wanted.add(name);\nconst classes=new Map()`);
 source=replaceOnce(source,"if(wanted.has(name)&&ap.namespace(c).readUtf8String()==='')classes.set(name,c);",`if(wanted.has(name)&&ap.namespace(c).readUtf8String()===''){if(${JSON.stringify([...new Set([...config.methods.map(m=>m.className),...config.fields.map(f=>f.className)])])}.includes(name)&&classes.has(name))throw Error('Ambiguous research class '+name);classes.set(name,c);}`);
 source=replaceOnce(source,'let attributionHooks,recoveryHooks,defenseSampler;','let attributionHooks,recoveryHooks,defenseSampler,phase51;\nfunction emitResearchDamage(f,e){e.t=now();phase51.captureDamage(f,e);}');
 source=replaceOnce(source,"const hit=method('SimpleEnemy'",`phase51=preparePhase51({game,ap,classes,method,field,type,attach,life,heroId,now,emit},${JSON.stringify(config)});phase51.install();\nconst hit=method('SimpleEnemy'`);
 source=replaceOnce(source,'st.hits.push(f);return f;','st.hits.push(f);phase51.beginHp(f);return f;');
 source=replaceOnce(source,"emit({kind:'damage',amount,actual:true","emitResearchDamage(f,{kind:'damage',amount,actual:true");
 source=replaceOnce(source,"enabled=true;for(const metric", "phase51.enable();enabled=true;for(const metric");
 source=replaceOnce(source,'return {attached: listeners.length,','return {research:phase51.summary(),attached: listeners.length,');
 // Try every owned cleanup even after a failure. Restoration is verified by the
 // independent identity probe AFTER this script unloads, never in this RPC.
 source=replaceOnce(source,"rpc.exports={start,stop(){enabled=false;attributionHooks?.drain?.();for(const l of listeners)l.detach();emit({kind:'capability',metric:'capture',available:false});flush();return true;}};",`let researchStopResult;rpc.exports={start,stop(){if(researchStopResult){if(researchStopResult.error)throw Error(researchStopResult.error);return true;}enabled=false;const errors=[],attempt=(name,fn)=>{try{fn();}catch(e){errors.push(name+': '+String(e));}};attempt('research stop',()=>phase51?.stop());attempt('attribution drain',()=>attributionHooks?.drain?.());for(const l of listeners.splice(0))attempt('listener detach',()=>l.detach());attempt('flush interceptors',()=>Interceptor.flush());attempt('flush events',()=>{emit({kind:'capability',metric:'capture',available:false});flush();});researchStopResult={error:errors.join('; ')};if(researchStopResult.error)throw Error(researchStopResult.error);return true;}};`);
 const agentFiles=['defense-agent.js','attribution-hooks.js','recovery-hooks.js','live-agent.js','research/phase51/agent.js','research/phase51/native-contract.json'].map(f=>path.join(root,f));
 if(config.phase52)agentFiles.push(path.join(root,'research/phase52/agent.js'),path.join(root,'research/phase52/native-contract.json'));
 return {agentFiles,source:agentFiles.slice(0,3).map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n'+(config.phase52?fs.readFileSync(path.join(root,'research/phase52/agent.js'),'utf8')+'\n':'')+fs.readFileSync(path.join(root,'research/phase51/agent.js'),'utf8')+'\n'+source};
}
