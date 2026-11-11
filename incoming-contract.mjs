// PR #5's compatible boundary checks apply to NEW HTTP deliveries. Historical
// replay retains its established schema (including events without legacy IDs).
export function validateIncomingEvent(e) {
 if(!e||typeof e!=='object'||Array.isArray(e))throw Error('Invalid event object');
 for(const k of ['id','ownerId','source','element','buff','enemyLifeId']) {
  if(e[k]===undefined||e[k]===null)continue;
  if(typeof e[k]!=='string'||!e[k].trim())throw Error('Invalid event '+k);
 }
 for(const k of ['crit','creditConfirmed','activationConfirmed']) {
  if(e[k]===undefined||(k==='crit'&&e[k]===null))continue;
  if(typeof e[k]!=='boolean')throw Error('Invalid event '+k);
 }
 if(e.overkill!==undefined&&(!Number.isFinite(e.overkill)||e.overkill<0))throw Error('Invalid overkill');
 if(e.kind==='proc'&&(!['attempt','activation'].includes(e.stage)||typeof e.proc!=='string'||!e.proc.trim()||(e.count!==undefined&&(!Number.isSafeInteger(e.count)||e.count<=0))))throw Error('Invalid proc event');
 if(e.kind==='capability'&&(typeof e.metric!=='string'||!e.metric.trim()||typeof e.available!=='boolean'))throw Error('Invalid capability event');
}
