import {validateAmount,sum,safeNumber,rate} from './money.mjs';
export const rewardResources=['gold','diamonds','exp'];
export const rewardSources=['combat','rift_boss','treasure_realm','other','unknown'];

export function validateReward(e){
 if(e.kind!=='reward')return;validateAmount(e.amount);if(typeof e.amount==='string'&&(!e.awardId||e.actual!==true))throw Error('Exact rewards require transaction evidence');
 for(const key of ['awardId','sessionId','sourceBasis'])if(e[key]!==undefined&&(typeof e[key]!=='string'||!e[key].trim()))throw Error('Invalid reward '+key);
 if(e.actual!==undefined&&e.actual!==true)throw Error('Reward must be actual awarded income');
 if(e.rewardSource!==undefined&&!rewardSources.includes(e.rewardSource))throw Error('Unknown reward source');
 if(e.sourceVerified!==undefined&&typeof e.sourceVerified!=='boolean')throw Error('Invalid reward source evidence');
 if(e.sourceVerified===true&&(!e.sourceBasis||!e.rewardSource||!e.awardId||!e.id||e.actual!==true))throw Error('Verified reward source needs a basis and category');
 // Optional transaction evidence is additive; historical reward records remain valid.
 if(e.awardId!==undefined&&typeof e.amount==='number'&&e.amount>Number.MAX_SAFE_INTEGER)throw Error('Reward amount exceeds exact numeric range');
 if(e.awardId!==undefined&&(typeof e.id!=='string'||!e.id.trim()||e.actual!==true))throw Error('Transaction rewards require id and actual:true');
}
export function activeSeconds(start,end,pauses){
 if(start===null||end===null||end<=start)return 0;
 return Math.max(0,end-start-pauses.reduce((n,[a,b])=>n+Math.max(0,Math.min(b,end)-Math.max(a,start)),0));
}
function rates(events,start,end,pauses,complete){
 const duration=activeSeconds(start,end,pauses),totalExact=sum(events.map(e=>e.amount)),total=safeNumber(totalExact);
 const perMinute=duration&&total!==null?total*60/duration:null;
 const windows=Object.fromEntries([60,300].map(seconds=>{
  const elapsed=Math.min(seconds,duration);
  const amountExact=sum(events.filter(e=>e.t<=end&&activeSeconds(e.t,end,pauses)<seconds).map(e=>e.amount)),amount=safeNumber(amountExact);
  const rate=elapsed&&amount!==null?amount*60/elapsed:null;
  return [seconds,{seconds,observedSeconds:elapsed,total:amount,totalExact:amountExact,perMinute:rate,perHour:complete&&rate!==null?rate*60:null}];
 }));
 return {perMinute,perMinuteExact:rate(totalExact,duration),perHour:complete&&perMinute!==null?perMinute*60:null,windows};
}
export function farmingSnapshot(meter,end,pauses){
 const rows=rewardResources.map(resource=>{
  const observed=meter.rewardObserved.has(resource),declared=meter.rewardAvailability.get(resource);
  const available=declared===undefined?observed:declared;
  const since=meter.rewardCoverageSince.get(resource)??meter.first;
  const events=meter.farmingEvents.filter(e=>e.resource===resource&&e.t>=(since??0)&&e.t<=end);
  const complete=meter.lost===0&&!meter.rewardCoverageGaps.has(resource);
  const measured=rates(events,since,end,pauses,complete);
  return {resource,available,complete,recordedTotal:meter.rewards[resource],recordedTotalExact:meter.rewardsExact[resource],totalExact:available?meter.rewardsExact[resource]:null,total:available?meter.rewards[resource]:null,
   observedSince:available?since:null,observedSeconds:available?activeSeconds(since,end,pauses):null,
   perMinute:available?measured.perMinute:null,perMinuteExact:available?measured.perMinuteExact:null,perHour:available?measured.perHour:null,
   windows:available?measured.windows:Object.fromEntries([60,300].map(seconds=>[seconds,{seconds,observedSeconds:null,total:null,perMinute:null,perHour:null}])),
   sources:available?rewardSources.map(source=>{
    const all=meter.farmingEvents.filter(e=>e.resource===resource&&e.source===source&&e.t<=end);
    return {source,total:safeNumber(sum(all.map(e=>e.amount))),totalExact:sum(all.map(e=>e.amount)),...rates(events.filter(e=>e.source===source),since,end,pauses,complete)};
   }):[]};
 });
 return {sessionId:meter.farmingSessionId,clock:'monotonic active seconds; explicit pauses only',paused:meter.pauseStart!==null,asOf:end,
  nativeCapture:'unverified-disabled',pauseTracking:meter.pauses.length||meter.pauseStart!==null?'explicit-events':'unavailable',
  complete:meter.lost===0&&!meter.rewardCoverageGaps.size,rows,
  encounters:[...new Set(meter.farmingEvents.map(e=>e.encounterId))].map(encounterId=>({encounterId,totals:Object.fromEntries(rewardResources.map(resource=>[resource,rows.find(r=>r.resource===resource).available?safeNumber(sum(meter.farmingEvents.filter(e=>e.encounterId===encounterId&&e.resource===resource).map(e=>e.amount))):null]))}))};
}
