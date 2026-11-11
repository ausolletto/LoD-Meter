import {int64,rate} from './money.mjs';
const kinds=new Set(['diamond_transaction','rift_mission','rift_coverage']);
const fields=['income','expenses','attribution','lifecycle','clock'];
const text=v=>typeof v==='string'&&v.trim().length>0;
const canonical=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
export function validateRift(e){
 if(!kinds.has(e.kind))return;
 if(!text(e.id)||!text(e.sessionId)||!text(e.basis)||!['verified-native','synthetic'].includes(e.evidence))throw Error('Rift event needs identity and evidence');
 if(e.missionId!==undefined&&!text(e.missionId))throw Error('Invalid mission identity');
 if(e.kind==='diamond_transaction'){
  if(!text(e.transactionId)||e.resource!=='diamonds'||!['income','expense'].includes(e.direction)||!['committed','rejected'].includes(e.status))throw Error('Invalid Diamond transaction');
  const n=int64(e.amount);if(n<0n||e.status==='rejected'&&n!==0n)throw Error('Only actual accepted amounts; rejected amount must be zero');
  if(!['rift_reward','rift_cost','other'].includes(e.purpose)||e.direction==='income'&&e.purpose==='rift_cost'||e.direction==='expense'&&e.purpose==='rift_reward')throw Error('Invalid transaction purpose');
  if(e.purpose!=='other'&&(!text(e.missionId)||e.attributionVerified!==true))throw Error('Rift transaction needs verified mission attribution');
 }else{
  if(!text(e.missionId))throw Error('Mission identity required');
  if(e.kind==='rift_coverage'){
   if(!Number.isFinite(e.from)||e.from<0||!Number.isFinite(e.to)||e.to<e.from||e.to>e.t||!fields.every(k=>typeof e[k]==='boolean')||['bossDamage','castle','repeatCycle'].some(k=>e[k]!==undefined&&typeof e[k]!=='boolean'))throw Error('Invalid mission coverage interval');
  }else{
   if(!['prepare','start','end','settle'].includes(e.phase))throw Error('Invalid mission phase');
   if(e.phase==='start'&&(!text(e.bossId)||e.identityVerified!==true))throw Error('Verified native boss identity required');
   if(e.phase==='start'&&e.formationId!==undefined&&(!text(e.formationId)||e.formationVerified!==true))throw Error('Verified formation identity required');
   if(e.phase==='end'){
    if(!['success','failed','abandoned'].includes(e.outcome))throw Error('Mission outcome required');
    if(e.outcome==='success'&&(e.bossKilled!==true||!Number.isFinite(e.bossKillT)||e.bossKillT>e.t||e.bossKillT<0))throw Error('Success needs observed boss kill');
    if(e.castleAlive!==undefined&&typeof e.castleAlive!=='boolean')throw Error('Invalid Castle survival');
   }
  }
 }
}
export class RiftProfit {
 constructor(){this.sessionId=null;this.events=new Map();this.transactions=new Map();this.missions=new Map();this.damage=[];this.pauses=[];this.losses=[];}
 clone(){const copy=new RiftProfit();Object.assign(copy,structuredClone(this));return copy;}
 validateRelated(e){
  if(!['damage','loss','pause'].includes(e.kind))return;
  if(e.sessionId&&this.sessionId&&e.sessionId!==this.sessionId)throw Error('Rift session changed; start a new recording');
  if(e.kind==='damage'&&e.riftMissionId&&e.targetVerified===true){
   const mission=this.missions.get(e.riftMissionId);
   if(!mission?.start)throw Error('Boss damage requires an existing mission');
   if(mission.settle)throw Error('Boss damage after mission settlement');
  }
 }
 ingest(e){
  this.validateRelated(e);
  if(e.kind==='loss'&&e.count>0){this.losses.push(e.t);return;}
  if(e.kind==='damage'&&e.riftMissionId&&e.targetVerified===true){this.damage.push({...e});return;}
  if(e.kind==='pause'){this.pauses.push({...e});return;}
  if(!kinds.has(e.kind))return;
  validateRift(e);if(this.sessionId&&this.sessionId!==e.sessionId)throw Error('Rift session changed; start a new recording');
  const encoded=canonical(e);if(this.events.has(e.id)){if(this.events.get(e.id)!==encoded)throw Error('Conflicting Rift event ID');return false;}
  if(e.kind==='diamond_transaction'){
   const key=e.transactionId,body={...e};delete body.id;
   if(this.transactions.has(key)){const old={...this.transactions.get(key)};delete old.id;if(canonical(old)!==canonical(body))throw Error('Conflicting Diamond transaction');this.events.set(e.id,encoded);return false;}
   const mission=e.missionId&&this.missions.get(e.missionId);if(mission?.settle||!e.missionId&&[...this.missions.values()].some(m=>m.settle&&e.t>=m.start.t&&e.t<m.end.t))throw Error('Transaction after mission settlement');
   this.transactions.set(key,{...e});
  }else{
   const m=this.missions.get(e.missionId)||{id:e.missionId,coverage:[]};
   if(e.kind==='rift_coverage'){if(m.settle)throw Error('Coverage after settlement');m.coverage.push({...e});}
   else {
    if(m[e.phase])throw Error('Duplicate mission phase with new identity');
    if(e.phase==='prepare'&&(m.start||m.end||m.settle))throw Error('Preparation after mission start');
    if(e.phase==='start'&&(m.prepare&&m.prepare.t>e.t||[...this.missions.values()].some(x=>x.start&&(!x.end||e.t<x.end.t))))throw Error('Invalid or overlapping mission start');
    if(e.phase==='end'&&(!m.start||e.t<m.start.t||e.bossKillT!==undefined&&e.bossKillT<m.start.t))throw Error('Invalid mission end');
    if(e.phase==='settle'&&(!m.end||e.t<m.end.t))throw Error('Invalid mission settlement');
    m[e.phase]={...e};
   }
   this.missions.set(e.missionId,m);
  }
  this.sessionId=e.sessionId;this.events.set(e.id,encoded);return true;
 }
 snapshot(){
  const all=[...this.transactions.values()].filter(x=>x.status==='committed'),rows=[];
  for(const m of this.missions.values()){
   const start=m.start?.t,end=m.end?.t,from=m.prepare?.t??start,to=m.settle?.t;
   const covered=key=>{
    if(from===undefined||to===undefined||this.losses.some(t=>t>=from&&t<=to))return false;
    if(m.coverage.some(c=>c[key]===false&&c.to>=from&&c.from<=to))return false;
    let cursor=from;for(const c of m.coverage.filter(c=>c[key]).sort((a,b)=>a.from-b.from)){if(c.from>cursor)continue;if(c.to>=cursor)cursor=c.to;}return cursor>=to;
   };
   const coverage=Object.fromEntries(fields.map(k=>[k,covered(k)]));
   const transactions=all.filter(x=>x.missionId===m.id||!x.missionId&&x.purpose==='other'&&x.direction==='expense'&&start!==undefined&&end!==undefined&&x.t>=start&&x.t<end);
   const total=predicate=>transactions.filter(predicate).reduce((n,x)=>n+int64(x.amount),0n);
   const gross=total(x=>x.direction==='income'&&x.purpose==='rift_reward'),cost=total(x=>x.direction==='expense'&&x.purpose==='rift_cost'),other=total(x=>x.direction==='expense'&&x.purpose==='other');
   const consistent=[...transactions,...m.coverage,m.prepare,m.end,m.settle].filter(Boolean).every(x=>x.evidence===m.start?.evidence);
   const ready=!!m.start&&!!m.end&&!!m.settle&&end>start&&consistent&&fields.every(k=>coverage[k])&&transactions.every(x=>x.t>=from&&x.t<=to&&(x.missionId===m.id?x.attributionVerified===true:true));
   const duration=end!==undefined&&start!==undefined?end-start:null;
   let pauseStart=null,paused=0;for(const p of this.pauses){if(p.paused)pauseStart??=p.t;else if(pauseStart!==null){paused+=Math.max(0,Math.min(end??p.t,p.t)-Math.max(start??p.t,pauseStart));pauseStart=null;}}if(pauseStart!==null&&end!==undefined)paused+=Math.max(0,end-Math.max(start,pauseStart));
   const net=gross-cost-other;
   const damage=this.damage.filter(d=>d.riftMissionId===m.id&&d.targetId===m.start?.bossId&&d.t>=start&&d.t<=end).reduce((n,d)=>n+d.amount,0);
   rows.push({missionId:m.id,bossId:m.start?.bossId??null,bossName:m.start?.bossName??null,formationId:m.start?.formationId??null,formationName:m.start?.formationName??null,evidence:m.start?.evidence??null,outcome:m.end?.outcome??'in-progress',start:start??null,end:end??null,settledAt:to??null,available:ready,coverage,missing:fields.filter(k=>!coverage[k]),durationSeconds:duration,preparationSeconds:m.prepare&&m.start?start-from:null,settlementSeconds:to!==undefined&&end!==undefined?to-end:null,pausedSeconds:this.pauses.length?paused:null,bossKillSeconds:m.end?.bossKillT!==undefined?m.end.bossKillT-start:null,bossDps:covered('bossDamage')&&covered('lifecycle')&&duration>0?damage/duration:null,castleSurvived:covered('castle')?m.end?.castleAlive??null:null,grossDiamonds:ready?String(gross):null,riftCost:ready?String(cost):null,otherSpending:ready?String(other):null,diamondsSpent:ready?String(cost+other):null,netDiamonds:ready?String(net):null,missionNetBeforeOtherSpending:ready?String(gross-cost):null,netPerMinute:ready?rate(String(net),duration):null,netPerHour:ready?rate(String(net),duration,3600):null,observed:{gross:String(gross),riftCost:String(cost),otherSpending:String(other)},transactionIds:transactions.map(x=>x.transactionId)});
  }
  const aggregate=selected=>{
   const available=selected.length>0&&selected.every(m=>m.available&&m.durationSeconds>0),success=selected.filter(m=>m.outcome==='success'),duration=selected.reduce((n,m)=>n+(m.durationSeconds??0),0);
   const total=k=>selected.reduce((n,m)=>n+BigInt(m[k]??0),0n).toString(),net=total('netDiamonds');
   return {available,missions:selected.length,completedMissions:available?success.length:null,grossDiamonds:available?total('grossDiamonds'):null,diamondsSpent:available?total('diamondsSpent'):null,riftCost:available?total('riftCost'):null,otherSpending:available?total('otherSpending'):null,netDiamonds:available?net:null,missionSeconds:available?duration:null,netPerMinute:available?rate(net,duration):null,netPerHour:available?rate(net,duration,3600):null,averageCompletionSeconds:available&&success.length?success.reduce((n,m)=>n+m.durationSeconds,0)/success.length:null,averageNetPerMission:available?rate(net,selected.length,1):null};
  };
  const summary=aggregate(rows);if(all.some(t=>t.missionId&&!this.missions.has(t.missionId))){for(const k of Object.keys(summary))if(!['missions','available'].includes(k))summary[k]=null;summary.available=false;}const group=key=>[...new Set(rows.map(m=>m[key]).filter(Boolean))].map(id=>({id,...aggregate(rows.filter(m=>m[key]===id))}));
  const bosses=group('bossId'),formations=group('formationId');
  const ranked=bosses.filter(b=>b.available&&b.completedMissions>0).sort((a,b)=>{const x=BigInt(a.netPerMinute.numerator)*BigInt(b.netPerMinute.denominator),y=BigInt(b.netPerMinute.numerator)*BigInt(a.netPerMinute.denominator);return x>y?-1:x<y?1:0;});
  const first=Math.min(...rows.map(m=>m.start-(m.preparationSeconds??0))),last=Math.max(...rows.map(m=>m.settledAt??m.end??m.start));
  let cycleThrough=first;
  for(const c of [...this.missions.values()].flatMap(m=>m.coverage).filter(c=>c.repeatCycle===true&&c.lifecycle&&c.clock).sort((a,b)=>a.from-b.from)){if(c.from<=cycleThrough&&c.to>=cycleThrough)cycleThrough=c.to;}
  const cycleGap=[...this.missions.values()].flatMap(m=>m.coverage).some(c=>c.repeatCycle===false&&c.to>=first&&c.from<=last)||this.losses.some(t=>t>=first&&t<=last);
  const overheadReady=summary.available&&rows.every(m=>m.preparationSeconds!==null)&&cycleThrough>=last&&!cycleGap;
  return {sessionId:this.sessionId,nativeHooks:'disabled',durationPolicy:'wall mission duration includes pauses; preparation, settlement and repeat gaps are separate',...summary,bestBossBasis:'net per mission minute; overhead shown separately',bestBossId:summary.available?ranked[0]?.id??null:null,rows,bosses,formations,longTerm:{available:overheadReady,elapsedSeconds:overheadReady?last-first:null,overheadSeconds:overheadReady?last-first-summary.missionSeconds:null,netPerMinute:overheadReady?rate(summary.netDiamonds,last-first):null,netPerHour:overheadReady?rate(summary.netDiamonds,last-first,3600):null}};
 }
}
