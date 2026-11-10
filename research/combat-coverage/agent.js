// Included ONLY by the explicitly selected combat research bundle.
// Pure scope bookkeeping; every native read is supplied by the existing callbacks.
function createCombatProvenance({sessionId,limits,threadId,now,fatal,loss}) {
 let active=false,closed=false,serial=0,count=0;
 const hp=new Map(),prepared=new Map(),deaths=new Set();
 const stack=(m,t)=>{if(!m.has(t))m.set(t,[]);return m.get(t);};
 const id=kind=>sessionId+':'+kind+':'+(++serial);
 function check(){if(++count>limits.maxCombatEvidence)throw Error('Combat native evidence limit');}
 function push(m,t,f){const s=stack(m,t);if(s.length>=limits.maxDepth)throw Error('Combat scope depth limit');s.push(f);return f;}
 function pop(m,t,f){if(stack(m,t).pop()!==f)throw Error('Combat scope stack mismatch');}
 function guarded(fn){return function(...args){if(!active)return null;try{return fn(...args);}catch(e){active=false;fatal(String(e));throw e;}};}
 return {
  enable(){if(closed)throw Error('Combat research is closed');active=true;},
  preparedEnter:guarded(row=>{check();const t=threadId();const f={...row,schema:'combat-terminal-v1',sessionId,scopeId:id('prepared'),threadId:t,enclosingHpScopeId:stack(hp,t).at(-1)?.scopeId??null,parentPreparedScopeId:stack(prepared,t).at(-1)?.scopeId??null,enteredAt:now(),status:'open',hpScopeIds:[]};return push(prepared,t,f);}),
  preparedExit:guarded(f=>{if(!f)return;pop(prepared,threadId(),f);f.status='returned';f.returnedAt=now();}),
  hpEnter:guarded((frame,row)=>{check();if(row.criticalByte!==0&&row.criticalByte!==1)throw Error('Invalid HP isCritical byte');const t=threadId();frame.combat={schema:'combat-terminal-v1',sessionId,scopeId:id('hp'),threadId:t,parentHpScopeId:stack(hp,t).at(-1)?.scopeId??null,targetPointer:frame.key,targetLife:frame.life,owner:row.owner,capturedOwnerId:frame.ownerId??null,explicitScopeOwnerId:row.explicitOwnerId??null,ownerConflict:!!row.ownerConflict,ownerCandidates:frame.ownerCandidates??[],critical:row.criticalByte===1,criticalByte:row.criticalByte,beforeHp:frame.before,enteredAt:now(),status:'open',prepared:stack(prepared,t).at(-1)??null};if(frame.combat.prepared){frame.combat.prepared.hpScopeIds.push(frame.combat.scopeId);if(frame.combat.prepared.hpScopeIds.length>limits.maxDepth)throw Error('Prepared HP scope list limit');}push(hp,t,frame.combat);}),
  hpExit:guarded((frame,row)=>{const f=frame.combat;if(!f)throw Error('Missing HP research scope');pop(hp,threadId(),f);f.status='returned';f.returnedAt=now();f.endTargetLife=row.targetLife;f.afterHp=row.afterHp;f.childrenHpLoss=frame.children;}),
  damage(frame,event){if(!frame.combat)return event;return {...event,nativeCombat:{...frame.combat,exclusiveHpLoss:event.amount}};},
  deathEnter:guarded(row=>{check();const t=threadId(),top=stack(hp,t).at(-1),same=!!top&&top.targetPointer===row.targetPointer&&top.targetLife===row.targetLife;const f={...row,schema:'combat-terminal-v1',sessionId,scopeId:id('death'),threadId:t,enteredAt:now(),status:'open',enclosingHpScopeId:same?top.scopeId:null,enclosingHpVerified:same,hpAtEntry:top?{scopeId:top.scopeId,targetPointer:top.targetPointer,targetLife:top.targetLife,threadId:top.threadId,owner:top.owner}:null};deaths.add(f);return f;}),
  deathExit:guarded((f,row)=>{if(!f||!deaths.delete(f))throw Error('Missing death research scope');f.status='returned';f.returnedAt=now();Object.assign(f,row);return f;}),
  stop(){if(closed)return;closed=true;active=false;let open=deaths.size;for(const map of [hp,prepared])for(const frames of map.values())for(const f of frames){f.status='aborted';open++;}for(const f of deaths)f.status='aborted';hp.clear();prepared.clear();deaths.clear();if(open)loss(open,'Combat research stopped with open scopes');},
  summary(){return {contract:'combat-terminal-v1',researchOnly:true,productionEnabled:false,nativeScopes:count,naCoverage:'unavailable'};}
 };
}
