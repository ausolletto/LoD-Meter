// Presentation projection, shared by desktop and offline tests.
export function diagnostics(s){
 const t=s.telemetry,c=s.capture,q=s.quality||{},crit=t?.crit,g=t?.gold;
 const warnings=[];
 if(c?.complete===false||q.complete===false)warnings.push('Capture is incomplete. Observed subtotals are retained; complete rates are unavailable.');
 if(!crit?.knownHits)warnings.push('Critical-hit coverage is unavailable. This does not mean zero critical hits.');
 else if(crit.knownHits<crit.hits)warnings.push('Critical-hit rate covers only known hits. Unknown hits are excluded from that denominator.');
 if(!g?.complete)warnings.push('Gold income coverage is incomplete. Kill Gold, Basic Attack Gold, mining and Demon Tower paths require validation.');
 if(s.unattributedDamage>0)warnings.push('Some damage has no verified hero owner. Poison reconciliation remains separate.');
 if(crit?.pendingObservations||g?.pendingAttributions)warnings.push('Unmatched observations are pending. They do not add damage or rewards.');
 warnings.push('Proc checks and kill credit do not prove Gold reward ownership.');
 const value=x=>x===undefined||x===null?'Unavailable':String(x);
 return {summary:[
  {metric:'Capture status',value:c?.status||(s.connected?'Receiving events':'Historical / offline'),detail:c?.error||'No automatic gameplay test'},
  {metric:'Session',value:value(c?.sessionId||s.sessionId),detail:'Recording identity; a new process requires a new session'},
  {metric:'Completeness',value:c?c.complete?'Complete':'Incomplete':q.complete===false?'Incomplete':'Not independently established',detail:'A clean event stream alone does not prove clean shutdown'},
  {metric:'Delivered / captured events',value:value(c?.deliveredEvents)+' / '+value(c?.capturedEvents),detail:'Final collector manifest, when present'},
  {metric:'Dropped / undelivered events',value:value(q.droppedEvents)+' / '+value(c?.undeliveredEvents),detail:'Missing counts are not treated as zero'},
  {metric:'Damage reconciliation',value:value(s.totalDamage),detail:'Hero '+value(s.heroDamage)+' + mechanic '+value(s.mechanicDamage)+' + unassigned '+value(s.unattributedDamage)},
  {metric:'Critical-hit coverage',value:crit?.knownHits?crit.knownHits+' known / '+crit.hits+' hits':'Unavailable',detail:'Critical damage means HP loss from flagged hits, not bonus damage'},
  {metric:'Gold income coverage',value:g?.complete?'Complete':'Unavailable',detail:'Observed accepted subtotal: '+value(g?.observedExact)+'; exact decimal values'},
  {metric:'Gold / minute · hour',value:value(g?.perMinute?.decimal)+' / '+value(g?.perHour?.decimal),detail:'Only available with complete income coverage'},
  {metric:'Unknown damage ownership',value:value(s.unknownOwnershipDamage),detail:'Poison reconciliation: '+value(s.roundingResidualDamage)},
  {metric:'New native observers',value:'Disabled',detail:'Crit bridge, Gold source and reward ownership need an approved bounded test'},
  {metric:'Rift profit',value:s.riftProfit?.available?'Available':'Unavailable',detail:'Independent verified income, spending and mission coverage; no automatic cost'}
 ],warnings};
}
