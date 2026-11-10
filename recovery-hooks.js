// Terminal resource mutations only: wrappers are deliberately not hooked.
// CastleRestoreSource is a 32-byte value type passed by reference on Windows x64.
function installRecoveryHooks({method,field,attach,thread,safe,emit,text}){
 const installed=[],unavailable=[];
 let sourceOffsets;
 try{sourceOffsets=Object.fromEntries(['ActorKey','DisplayName','IsUnit','Note'].map(n=>[n,field('CastleRestoreSource',n)-16]));if(JSON.stringify(Object.values(sourceOffsets))!==JSON.stringify([0,8,16,24]))throw Error('Unexpected CastleRestoreSource layout');}
 catch(e){return {installed,unavailable:['CastleRestoreSource: '+e.message]};}
 function source(p){if(!p||p.isNull())return {};const actorKey=text(p.add(sourceOffsets.ActorKey).readPointer()),isUnit=p.add(sourceOffsets.IsUnit).readU8()!==0;return {sourceActorKey:actorKey,sourceNote:text(p.add(sourceOffsets.Note).readPointer()),sourceDisplayName:text(p.add(sourceOffsets.DisplayName).readPointer()),ownerId:isUnit&&/^u:(\d+)$/.test(actorKey||'')?actorKey.slice(2):null,ownerBasis:isUnit&&/^u:(\d+)$/.test(actorKey||'')?'CastleRestoreSource.ForHero: u: + HeroUnit.CachedHeroId':null};}
 const specs=[['hp','Heal',['System.Single','CastleRestoreSource'],'_hp',2],['mp','RestoreMP',['System.Single','System.String','CastleRestoreSource','System.Boolean'],'_mp',3]];
 for(const [resource,name,signature,valueField,sourceIndex]of specs){
  try{const m=method('CastleBase',name,signature),off=field('CastleBase',valueField);if(m.static)throw Error('Unexpected static recovery method');
   attach(m,{onEnter(args){this.recoveryFrame=safe(()=>{const frame={resource,key:args[0].toString()+':'+resource,p:args[0],off,before:args[0].add(off).readFloat(),children:0,...source(args[sourceIndex])};(thread().recoveries??=[]).push(frame);return frame;});},onLeave(){safe(()=>{const f=this.recoveryFrame;if(!f)return;const stack=thread().recoveries,index=stack.lastIndexOf(f);if(index>=0)stack.splice(index,1);const after=f.p.add(f.off).readFloat(),inclusive=Math.max(0,after-f.before);if(!Number.isFinite(inclusive))throw Error('Nonfinite resource delta');for(let i=stack.length-1;i>=0;i--)if(stack[i].key===f.key){stack[i].children+=inclusive;break;}emit({kind:'recovery',resource:f.resource,amount:Math.max(0,inclusive-f.children),actual:true,ownerId:f.ownerId,ownerBasis:f.ownerBasis,sourceActorKey:f.sourceActorKey,sourceNote:f.sourceNote,sourceDisplayName:f.sourceDisplayName,basis:'terminal Castle resource delta; nested same-resource deltas excluded'});});}});
   installed.push('CastleBase.'+name);emit({kind:'capability',metric:resource+'_recovery',available:true});
  }catch(e){unavailable.push('CastleBase.'+name+': '+e.message);}
 }
 return {installed,unavailable};
}
