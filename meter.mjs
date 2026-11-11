import {CombatAnalysis,finalizeCombat} from './combat-analysis.mjs';
import {RiftProfit,validateRift} from './rift-profit.mjs';
import {validateReward,farmingSnapshot} from './farming.mjs';
import {Meter as OriginalMeter,damageParts} from './engine-base.mjs';
import {damageReports,procReports,controlReports} from './reporting.mjs';
import {newIdentity,validateIdentity,rememberIdentity,previewIdentity} from './event-identity.mjs';
import {Telemetry,telemetryKinds,validateTelemetry,relevant} from './telemetry.mjs';
import {diagnostics} from './diagnostics.mjs';

export function validateEvent(e) {
 if (!e || typeof e !== 'object' || !Number.isFinite(e.t) || e.t < 0) throw Error('Event needs nonnegative monotonic seconds');
 if(!['damage','buff_attribution','death','proc','recovery','reward','capability','loss','pause','encounter','vitals','control','defense','diamond_transaction','rift_mission','rift_coverage',...telemetryKinds].includes(e.kind)) throw Error('Unknown event kind');
 if(['damage','buff_attribution','recovery'].includes(e.kind)&&(!Number.isFinite(e.amount)||e.amount<0))throw Error('Invalid amount');
 if(e.kind==='damage'&&e.actual!==true)throw Error('Damage must be actual HP loss, not requested damage');
 if(e.allocations!==undefined){
  if(e.kind!=='damage'||e.ownerId||e.source!=='100007'||e.poisonCredit?.validated!==true||!Array.isArray(e.allocations)||!e.allocations.length||e.allocations.length>64)throw Error('Invalid poison allocations');
  let sum=0;const owners=new Set();for(const a of e.allocations){if(!a||typeof a.ownerId!=='string'||!/^\d+$/.test(a.ownerId||'')||!Number.isFinite(a.amount)||a.amount<=0||owners.has(a.ownerId))throw Error('Invalid poison credit');sum+=a.amount;owners.add(a.ownerId);}if(sum>e.amount)throw Error('Poison credits exceed actual HP loss');
 }
 if(e.mechanicAllocations!==undefined){
  if(e.kind!=='damage'||e.ownerId||!Array.isArray(e.mechanicAllocations)||!e.mechanicAllocations.length||e.mechanicAllocations.length>2)throw Error('Invalid mechanic allocations');
  const ids=new Set();let sum=(e.allocations||[]).reduce((n,a)=>n+a.amount,0);for(const a of e.mechanicAllocations){if(!a||!['poison-mist-defense','lightning-barrier'].includes(a.mechanicId)||a.verified!==true||typeof a.basis!=='string'||!a.basis||!Number.isFinite(a.amount)||a.amount<=0||ids.has(a.mechanicId))throw Error('Invalid mechanic credit');if(a.mechanicId==='poison-mist-defense'&&(e.source!=='100007'||e.poisonCredit?.validated!==true))throw Error('Unverified poison mechanic');if(a.mechanicId==='lightning-barrier'&&e.source!=='lightning-barrier-reflect')throw Error('Unverified reflection');sum+=a.amount;ids.add(a.mechanicId);}if(sum>e.amount)throw Error('Combined credits exceed HP loss');
 }
 if(e.poisonReconciliation!==undefined){
  const r=e.poisonReconciliation,known=(e.allocations||[]).reduce((n,a)=>n+a.amount,0),mechanics=(e.mechanicAllocations||[]).reduce((n,a)=>n+a.amount,0),remaining=e.amount-(known+mechanics);
  if(e.kind!=='damage'||e.ownerId||e.source!=='100007'||e.poisonCredit?.validated!==true||!r||r.ownerId!==null||r.sourceVerified!==true||r.sourceMechanicId!=='poison-mist-defense'||r.status!=='source-verified-amount-unreconciled'||!['native-share-underfill','native-share-exceeds-hp'].includes(r.cause)||!Number.isFinite(r.amount)||r.amount<=0||r.amount!==remaining||!Number.isFinite(r.nativeCandidateAmount)||r.nativeCandidateAmount<=0||!Number.isFinite(r.partitionDifference)||r.partitionDifference!==known+r.nativeCandidateAmount-e.amount||typeof r.basis!=='string'||!r.basis)throw Error('Invalid poison reconciliation evidence');
  if(r.cause==='native-share-exceeds-hp'&&(r.partitionDifference<=0||mechanics!==0))throw Error('Invalid poison overfill classification');
  if(r.cause==='native-share-underfill'&&(r.partitionDifference>=0||!e.mechanicAllocations?.some(a=>a.mechanicId==='poison-mist-defense'&&a.amount===r.nativeCandidateAmount)))throw Error('Invalid poison underfill classification');
 }
 if(e.kind==='death'&&!e.enemyLifeId)throw Error('Death needs enemy lifetime id');
 if(e.kind==='recovery'&&!['hp','mp'].includes(e.resource))throw Error('Unknown recovery resource');
 if(e.kind==='reward'&&!['gold','diamonds','exp'].includes(e.resource))throw Error('Unknown reward resource');
 validateReward(e);validateRift(e);validateTelemetry(e);
 if(e.kind==='capability'&&/^reward_(gold|diamonds|exp)$/.test(e.metric)&&typeof e.available!=='boolean')throw Error('Reward capability needs boolean availability');
 if(e.kind==='loss'&&(!Number.isSafeInteger(e.count)||e.count<0))throw Error('Invalid loss count');
 if(e.kind==='pause'&&typeof e.paused!=='boolean')throw Error('Pause needs boolean paused');
 if(e.kind==='encounter'&&(!e.encounterId||!['start','end'].includes(e.phase)))throw Error('Invalid encounter');
 if(e.kind==='vitals'&&(!['boss','castle'].includes(e.target)||!Number.isFinite(e.hp)||e.hp<0))throw Error('Invalid vitals');
 if(e.kind==='vitals'&&e.maxHp!==undefined&&(!Number.isFinite(e.maxHp)||e.maxHp<=0||e.hp>e.maxHp))throw Error('Invalid maximum HP');
 if(e.kind==='control'&&(typeof e.effect!=='string'||!e.effect||e.attemptConfirmed!==true||!['landed','immune','failed','unknown'].includes(e.outcome)||!Number.isSafeInteger(e.count??1)||(e.count??1)<1))throw Error('Control outcome needs a confirmed attempt, effect, outcome and positive count');
 if(e.kind==='defense'){
  for(const key of ['generalPoints','bossPoints','meleePoints','rangedPoints'])if(!Number.isFinite(e[key]))throw Error('Invalid defense points');
  for(const key of ['generalRate','bossRate','bossCombinedRate'])if(!Number.isFinite(e[key])||e[key]<0||e[key]>1)throw Error('Invalid defense rate');
 }
}

export class Meter extends OriginalMeter {
 constructor(){super();this.riftProfit=new RiftProfit();this.breakdown=new Map();this.unknownReasons={};this.poisonReconciliationRows=new Map();this.pauseStart=null;this.pauses=[];this.extraSeen=new Set();this.vitals={boss:null,castle:null};this.vitalStart={boss:null,castle:null};this.rewardObserved=new Set();this.farmingEvents=[];this.rewardAwardIds=new Set();this.rewardAvailability=new Map();this.rewardCoverageSince=new Map();this.rewardCoverageGaps=new Set();this.farmingSessionId=null;this.recoveryObserved=new Set();this.currentEncounter=null;this.encounters=new Map();this.controls=new Map();this.defense=null;}
 identity=newIdentity();
 telemetry=new Telemetry();
 combat=new CombatAnalysis();
 ingest(e){
  validateEvent(e);
  if(!validateIdentity(e,this.identity))return false;
  const accepted=this.ingestRecord(e);
  rememberIdentity(e,this.identity);
  if(accepted)this.combat.accept(e);
  return accepted;
 }
 ingestRecord(e){
  validateEvent(e);
  if(relevant(e))this.telemetry.check(e);
  if(e.id&&(this.seen.has(e.id)||this.extraSeen.has(e.id))&&(telemetryKinds.includes(e.kind)!==this.telemetry.ids.has(e.id))&&(telemetryKinds.includes(e.kind)||this.telemetry.ids.has(e.id)))throw Error('Conflicting telemetry/global event ID');
  if(!e.id||!this.seen.has(e.id)&&!this.extraSeen.has(e.id))this.riftProfit.validateRelated(e);
  if(e.id&&(this.seen.has(e.id)||this.extraSeen.has(e.id))&&['diamond_transaction','rift_mission','rift_coverage'].includes(e.kind)&&!this.riftProfit.events.has(e.id))throw Error('Conflicting global event ID');
  if(e.id&&this.riftProfit.events.has(e.id)&&!['diamond_transaction','rift_mission','rift_coverage'].includes(e.kind))throw Error('Conflicting global event ID');
  if(e.captureSequence!==undefined&&e.id&&(this.seen.has(e.id)||this.extraSeen.has(e.id)))throw Error('New sequence reused an event ID');
  if(['diamond_transaction','rift_mission','rift_coverage'].includes(e.kind)){const accepted=this.riftProfit.ingest(e);if(accepted){this.extraSeen.add(e.id);this.first=this.first===null?e.t:Math.min(this.first,e.t);this.last=this.last===null?e.t:Math.max(this.last,e.t);}return accepted;}
  const extra=['pause','encounter','vitals','control','defense'].includes(e.kind);
  if(e.id&&(this.seen.has(e.id)||this.extraSeen.has(e.id)))return false;
  if(telemetryKinds.includes(e.kind)){this.telemetry.ingest(e);this.extraSeen.add(e.id);return true;}
  if(e.kind==='reward'){
   if(e.sessionId&&this.farmingSessionId&&e.sessionId!==this.farmingSessionId)throw Error('Reward session changed; start a new recording');
   if(e.awardId&&this.rewardAwardIds.has(JSON.stringify([e.resource,e.awardId])))return false;
  }
  if(e.kind==='pause'&&this.controlTime!==undefined&&e.t<this.controlTime)throw Error('Control events must be ordered');
  if(e.kind==='pause')this.riftProfit.ingest(e);
  if(extra){
   if(['pause','encounter','vitals'].includes(e.kind)){
    if(this.controlTime!==undefined&&e.t<this.controlTime)throw Error('Control events must be ordered');
    this.controlTime=e.t;
   }
   if(e.id)this.extraSeen.add(e.id);
   this.first=this.first===null?e.t:Math.min(this.first,e.t);this.last=this.last===null?e.t:Math.max(this.last,e.t);
   if(e.kind==='pause'){if(e.paused&&this.pauseStart===null)this.pauseStart=e.t;else if(!e.paused&&this.pauseStart!==null){this.pauses.push([this.pauseStart,e.t]);this.pauseStart=null;}}
   if(e.kind==='encounter'){
    if(e.phase==='start'){this.currentEncounter=e.encounterId;this.encounters.set(e.encounterId,{id:e.encounterId,type:e.encounterType||'unknown',start:e.t,end:null});this.vitals={boss:null,castle:null};this.vitalStart={boss:null,castle:null};}
    else {const x=this.encounters.get(e.encounterId);if(x)x.end=e.t;if(this.currentEncounter===e.encounterId)this.currentEncounter=null;}
   }
   if(e.kind==='vitals'){this.vitals[e.target]={hp:e.hp,maxHp:e.maxHp??null,t:e.t};this.vitalStart[e.target]??={...this.vitals[e.target]};}
   if(e.kind==='defense'&&(!this.defense||e.t>=this.defense.t)){const {generalPoints,bossPoints,meleePoints,rangedPoints,generalRate,bossRate,bossCombinedRate,basis}=e;this.defense={t:e.t,generalPoints,bossPoints,meleePoints,rangedPoints,generalRate,bossRate,bossCombinedRate,basis:basis||'captured Castle stat bonuses'};this.supported.add('castle_defense');}
   if(e.kind==='control'){
    const ownerId=e.ownerId||'unattributed',key=JSON.stringify([ownerId,e.effect]);if(!this.controls.has(key))this.controls.set(key,{ownerId,effect:e.effect,attempts:0,landed:0,immune:0,failed:0,unknown:0});
    const row=this.controls.get(key),count=e.count??1;row.attempts+=count;row[e.outcome]+=count;this.supported.add('control_outcomes');
   }
   return true;
  }
  const accepted=super.ingest(e);if(!accepted)return false;
  this.telemetry.ingest(e);
  if(e.kind==='capability'&&/^reward_(gold|diamonds|exp)$/.test(e.metric)){
   const resource=e.metric.slice(7);
   if(e.available&&!this.rewardCoverageSince.has(resource))this.rewardCoverageSince.set(resource,this.rewardObserved.has(resource)?this.first:e.t);
   if(!e.available&&(this.rewardAvailability.get(resource)===true||!this.rewardAvailability.has(resource)&&this.rewardObserved.has(resource)))this.rewardCoverageGaps.add(resource);
   this.rewardAvailability.set(resource,e.available);
  }
  if(e.kind==='reward'){
   this.rewardObserved.add(e.resource);if(e.sessionId)this.farmingSessionId=e.sessionId;
   if(e.awardId)this.rewardAwardIds.add(JSON.stringify([e.resource,e.awardId]));
   this.farmingEvents.push({resource:e.resource,amount:e.amount,t:e.t,source:e.sourceVerified===true?e.rewardSource:'unknown',encounterId:e.encounterId||this.currentEncounter||null});
  }if(e.kind==='recovery')this.recoveryObserved.add(e.resource);
  if(e.kind==='damage'&&e.poisonReconciliation){const r=e.poisonReconciliation;let row=this.poisonReconciliationRows.get(r.cause);if(!row){row={cause:r.cause,damage:0,hits:0,partitionDifference:0};this.poisonReconciliationRows.set(r.cause,row);}row.damage+=r.amount;row.hits++;row.partitionDifference+=r.partitionDifference;}
  if(e.kind==='damage'||e.kind==='loss')this.riftProfit.ingest(e);
  if(e.kind==='damage'){for(const part of damageParts(e)){
   const fields={ownerId:part.ownerId||'unattributed',source:e.skillId||e.source||'unknown',element:e.element||'unknown',encounterId:e.encounterId||this.currentEncounter||'unspecified'};
   const key=JSON.stringify(Object.values(fields));if(!this.breakdown.has(key))this.breakdown.set(key,{...fields,damage:0,hits:0,critHits:0,critKnownHits:0});const row=this.breakdown.get(key);row.damage+=part.amount;row.hits++;if(typeof e.crit==='boolean'){row.critKnownHits++;if(e.crit)row.critHits++;}
   if(!part.ownerId){const why=e.attributionReason||'no validated owner captured';this.unknownReasons[why]=(this.unknownReasons[why]||0)+part.amount;}
  }}
  return true;
 }
 checkProfitBatch(batch){const events=batch.filter(e=>['diamond_transaction','rift_mission','rift_coverage'].includes(e?.kind));if(!events.length)return;const candidate=this.riftProfit.clone();for(const e of events){validateEvent(e);candidate.ingest(e);}}
 checkBatch(batch){
  const scope=previewIdentity(this.identity),ids=new Map();let controlTime=this.controlTime??-Infinity;
  const relevant=batch.some(e=>['diamond_transaction','rift_mission','rift_coverage'].includes(e?.kind)||e?.riftMissionId);
  const profit=relevant?this.riftProfit.clone():null;
  const telemetry=this.telemetry.preview();
  for(const e of batch){
   validateEvent(e);if(!validateIdentity(e,scope))continue;
   const rift=['diamond_transaction','rift_mission','rift_coverage'].includes(e.kind);
   const duplicate=e.id&&(ids.has(e.id)||this.seen.has(e.id)||this.extraSeen.has(e.id));
   if(duplicate&&(telemetryKinds.includes(e.kind)!==telemetry.ids.has(e.id))&&(telemetryKinds.includes(e.kind)||telemetry.ids.has(e.id)))throw Error('Conflicting telemetry/global event ID');
   if(duplicate&&telemetryKinds.includes(e.kind))telemetry.ingest(e);
   const wasRift=ids.has(e.id)?ids.get(e.id):this.riftProfit.events.has(e.id);
   if(duplicate&&rift!==wasRift&&(rift||wasRift))throw Error('Conflicting global event ID');
   if(duplicate&&e.captureSequence!==undefined)throw Error('New sequence reused an event ID');
   if(!duplicate||rift){
    telemetry.ingest(e);
    (profit??this.riftProfit).validateRelated(e);
    if(profit)profit.ingest(e);
    if(['pause','encounter','vitals'].includes(e.kind)){
     if(e.t<controlTime)throw Error('Control events must be ordered');controlTime=e.t;
    }
   }
   if(e.id)ids.set(e.id,rift);
   rememberIdentity(e,scope);
  }
 }
 snapshot(end=this.last){
  const s=super.snapshot(end),until=end??this.last;
  const intervals=[...this.pauses,...(this.pauseStart===null?[]:[[this.pauseStart,until]])];
  const paused=intervals.reduce((n,[a,b])=>n+Math.max(0,Math.min(b,until)-Math.max(a,this.first??a)),0);
  s.wallDuration=s.duration;s.pausedSeconds=paused;s.duration=Math.max(0,s.duration-paused);s.paused=this.pauseStart!==null;
  s.dps=s.duration?s.totalDamage/s.duration:0;
  s.killsPerMinute=this.supported.has('kills')&&s.duration?this.kills*60/s.duration:null;
  s.hpRestored=this.recoveryObserved.has('hp')?this.hp:null;s.mpRestored=this.recoveryObserved.has('mp')?this.mp:null;
  s.units=s.units.map(u=>({...u,dps:s.duration?u.damage/s.duration:0,hp:this.recoveryObserved.has('hp')?u.hp:null,mp:this.recoveryObserved.has('mp')?u.mp:null}));
  s.rewardPerHour=Object.fromEntries(Object.entries(this.rewards).map(([k,v])=>[k,this.rewardObserved.has(k)&&this.rewardAvailability.get(k)!==false&&s.duration&&v!==null?v*3600/s.duration:null]));
  s.diamondsPerMinute=this.rewardObserved.has('diamonds')&&this.rewardAvailability.get('diamonds')!==false&&s.duration&&this.rewards.diamonds!==null?this.rewards.diamonds*60/s.duration:null;
  s.damageBreakdown=[...this.breakdown.values()].map(r=>({...r,dps:s.duration?r.damage/s.duration:0}));
  const mechanicNames={'poison-mist-defense':'Poison Mist Defense','lightning-barrier':'Lightning Barrier'};
  s.mechanics=s.units.filter(u=>String(u.id).startsWith('mechanic:')).map(u=>({id:String(u.id).slice(9),name:mechanicNames[String(u.id).slice(9)],damage:u.damage,dps:u.dps,hits:u.hits,share:s.totalDamage?u.damage/s.totalDamage:null,ownerId:null,verified:true}));
  s.mechanicDamage=s.mechanics.reduce((n,m)=>n+m.damage,0);s.heroDamage=s.units.filter(u=>u.id!=='unattributed'&&!String(u.id).startsWith('mechanic:')).reduce((n,u)=>n+u.damage,0);
  s.units=damageReports(s.units.filter(u=>!String(u.id).startsWith('mechanic:')),s.damageBreakdown.filter(r=>!String(r.ownerId).startsWith('mechanic:')),s.totalDamage,s.duration);
  s.procReports=procReports(s.procs,s.duration);s.controlReports=controlReports([...this.controls.values()],s.duration);s.defense=this.defense?{...this.defense,ageSeconds:Math.max(0,(until??this.defense.t)-this.defense.t)}:null;
  s.unattributedDamage=this.units.get('unattributed')?.damage||0;s.poisonReconciliation=[...this.poisonReconciliationRows.values()].map(r=>({...r,ownerId:null,sourceVerified:true,amountUnresolved:true,dps:s.duration?r.damage/s.duration:0}));s.roundingResidualDamage=s.poisonReconciliation.reduce((n,r)=>n+r.damage,0);s.unknownOwnershipDamage=Math.max(0,s.unattributedDamage-s.roundingResidualDamage);s.unknownOwnershipHits=Math.max(0,(this.units.get('unattributed')?.hits||0)-s.poisonReconciliation.reduce((n,r)=>n+r.hits,0));s.unattributedDamageReasons={...this.unknownReasons};s.encounters=[...this.encounters.values()];
  s.vitals={...this.vitals};s.rift={diamondsPerMinute:s.diamondsPerMinute,bossHp:this.vitals.boss?.hp??null,castleHp:this.vitals.castle?.hp??null,survivalDuration:null,bossKillRisk:null};
  const castleFirst=this.vitalStart.castle,castleLast=this.vitals.castle,bossFirst=this.vitalStart.boss,bossLast=this.vitals.boss;
  if(castleFirst?.hp>0&&castleLast.t>castleFirst.t){const pausedWithin=intervals.reduce((n,[a,b])=>n+Math.max(0,Math.min(b,castleLast.t)-Math.max(a,castleFirst.t)),0);s.rift.survivalDuration=castleLast.t-castleFirst.t-pausedWithin;s.rift.survivalBasis=castleLast.hp===0?'observed Castle death':'observed alive through latest Castle sample; lower bound';}
  s.rift.bossTimeToKillSeconds=bossFirst&&bossLast.t>bossFirst.t&&bossFirst.hp>bossLast.hp?bossLast.hp/((bossFirst.hp-bossLast.hp)/(bossLast.t-bossFirst.t)):null;
  s.rift.bossTimeToKillBasis=s.rift.bossTimeToKillSeconds===null?null:'linear observed HP depletion; assumes same boss and unchanged damage/healing';
  s.farming=farmingSnapshot(this,until,intervals);s.riftProfit=this.riftProfit.snapshot();
  s.quality={droppedEvents:this.lost,complete:this.lost===0,critKnownHits:s.units.reduce((n,u)=>n+u.critKnownHits,0),predictionReady:false};
  s.telemetry=this.telemetry.snapshot(this.first,until,s.duration);
  s.combat=this.combat.snapshot(s,this.telemetry,this.first,until);
  s.diagnostics=diagnostics(s);
  return finalizeCombat(s);
 }
}
