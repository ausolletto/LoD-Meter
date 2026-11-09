import {Meter as OriginalMeter} from './engine-base.mjs';

export function validateEvent(e) {
 if (!e || typeof e !== 'object' || !Number.isFinite(e.t) || e.t < 0) throw Error('Event needs nonnegative monotonic seconds');
 if(!['damage','buff_attribution','death','proc','recovery','reward','capability','loss','pause','encounter','vitals'].includes(e.kind)) throw Error('Unknown event kind');
 if(['damage','buff_attribution','recovery','reward'].includes(e.kind)&&(!Number.isFinite(e.amount)||e.amount<0))throw Error('Invalid amount');
 if(e.kind==='damage'&&e.actual!==true)throw Error('Damage must be actual HP loss, not requested damage');
 if(e.kind==='death'&&!e.enemyLifeId)throw Error('Death needs enemy lifetime id');
 if(e.kind==='recovery'&&!['hp','mp'].includes(e.resource))throw Error('Unknown recovery resource');
 if(e.kind==='reward'&&!['gold','diamonds','exp'].includes(e.resource))throw Error('Unknown reward resource');
 if(e.kind==='loss'&&(!Number.isSafeInteger(e.count)||e.count<0))throw Error('Invalid loss count');
 if(e.kind==='pause'&&typeof e.paused!=='boolean')throw Error('Pause needs boolean paused');
 if(e.kind==='encounter'&&(!e.encounterId||!['start','end'].includes(e.phase)))throw Error('Invalid encounter');
 if(e.kind==='vitals'&&(!['boss','castle'].includes(e.target)||!Number.isFinite(e.hp)||e.hp<0))throw Error('Invalid vitals');
 if(e.kind==='vitals'&&e.maxHp!==undefined&&(!Number.isFinite(e.maxHp)||e.maxHp<=0||e.hp>e.maxHp))throw Error('Invalid maximum HP');
}

export class Meter extends OriginalMeter {
 constructor(){super();this.breakdown=new Map();this.unknownReasons={};this.pauseStart=null;this.pauses=[];this.extraSeen=new Set();this.vitals={boss:null,castle:null};this.vitalStart={boss:null,castle:null};this.rewardObserved=new Set();this.currentEncounter=null;this.encounters=new Map();}
 ingest(e){
  validateEvent(e);
  const extra=['pause','encounter','vitals'].includes(e.kind);
  if(e.id&&(this.seen.has(e.id)||this.extraSeen.has(e.id)))return false;
  if(extra){
   if(this.controlTime!==undefined&&e.t<this.controlTime)throw Error('Control events must be ordered');
   this.controlTime=e.t;if(e.id)this.extraSeen.add(e.id);
   this.first=this.first===null?e.t:Math.min(this.first,e.t);this.last=this.last===null?e.t:Math.max(this.last,e.t);
   if(e.kind==='pause'){if(e.paused&&this.pauseStart===null)this.pauseStart=e.t;else if(!e.paused&&this.pauseStart!==null){this.pauses.push([this.pauseStart,e.t]);this.pauseStart=null;}}
   if(e.kind==='encounter'){
    if(e.phase==='start'){this.currentEncounter=e.encounterId;this.encounters.set(e.encounterId,{id:e.encounterId,type:e.encounterType||'unknown',start:e.t,end:null});this.vitals={boss:null,castle:null};this.vitalStart={boss:null,castle:null};}
    else {const x=this.encounters.get(e.encounterId);if(x)x.end=e.t;if(this.currentEncounter===e.encounterId)this.currentEncounter=null;}
   }
   if(e.kind==='vitals'){this.vitals[e.target]={hp:e.hp,maxHp:e.maxHp??null,t:e.t};this.vitalStart[e.target]??={...this.vitals[e.target]};}
   return true;
  }
  const accepted=super.ingest(e);if(!accepted)return false;
  if(e.kind==='reward')this.rewardObserved.add(e.resource);
  if(e.kind==='damage'){
   const fields={ownerId:e.ownerId||'unattributed',source:e.skillId||e.source||'unknown',element:e.element||'unknown',encounterId:e.encounterId||this.currentEncounter||'unspecified'};
   const key=JSON.stringify(Object.values(fields));if(!this.breakdown.has(key))this.breakdown.set(key,{...fields,damage:0,hits:0});const row=this.breakdown.get(key);row.damage+=e.amount;row.hits++;
   if(!e.ownerId){const why=e.attributionReason||'no validated owner captured';this.unknownReasons[why]=(this.unknownReasons[why]||0)+e.amount;}
  }
  return true;
 }
 snapshot(end=this.last){
  const s=super.snapshot(end),until=end??this.last;
  const intervals=[...this.pauses,...(this.pauseStart===null?[]:[[this.pauseStart,until]])];
  const paused=intervals.reduce((n,[a,b])=>n+Math.max(0,Math.min(b,until)-Math.max(a,this.first??a)),0);
  s.wallDuration=s.duration;s.pausedSeconds=paused;s.duration=Math.max(0,s.duration-paused);s.paused=this.pauseStart!==null;
  s.dps=s.duration?s.totalDamage/s.duration:0;
  s.killsPerMinute=this.supported.has('kills')&&s.duration?this.kills*60/s.duration:null;
  s.hpRestored=this.supported.has('hp_recovery')?this.hp:null;s.mpRestored=this.supported.has('mp_recovery')?this.mp:null;
  s.units=s.units.map(u=>({...u,dps:s.duration?u.damage/s.duration:0,hp:this.supported.has('hp_recovery')?u.hp:null,mp:this.supported.has('mp_recovery')?u.mp:null}));
  s.rewardPerHour=Object.fromEntries(Object.entries(this.rewards).map(([k,v])=>[k,this.rewardObserved.has(k)&&s.duration?v*3600/s.duration:null]));
  s.diamondsPerMinute=this.rewardObserved.has('diamonds')&&s.duration?this.rewards.diamonds*60/s.duration:null;
  s.damageBreakdown=[...this.breakdown.values()].map(r=>({...r,dps:s.duration?r.damage/s.duration:0}));
  s.unattributedDamage=this.units.get('unattributed')?.damage||0;s.unattributedDamageReasons={...this.unknownReasons};s.encounters=[...this.encounters.values()];
  s.vitals={...this.vitals};s.rift={diamondsPerMinute:s.diamondsPerMinute,bossHp:this.vitals.boss?.hp??null,castleHp:this.vitals.castle?.hp??null,survivalDuration:null,bossKillRisk:null};
  const castleFirst=this.vitalStart.castle,castleLast=this.vitals.castle,bossFirst=this.vitalStart.boss,bossLast=this.vitals.boss;
  if(castleFirst?.hp>0&&castleLast.t>castleFirst.t){const pausedWithin=intervals.reduce((n,[a,b])=>n+Math.max(0,Math.min(b,castleLast.t)-Math.max(a,castleFirst.t)),0);s.rift.survivalDuration=castleLast.t-castleFirst.t-pausedWithin;s.rift.survivalBasis=castleLast.hp===0?'observed Castle death':'observed alive through latest Castle sample; lower bound';}
  s.rift.bossTimeToKillSeconds=bossFirst&&bossLast.t>bossFirst.t&&bossFirst.hp>bossLast.hp?bossLast.hp/((bossFirst.hp-bossLast.hp)/(bossLast.t-bossFirst.t)):null;
  s.rift.bossTimeToKillBasis=s.rift.bossTimeToKillSeconds===null?null:'linear observed HP depletion; assumes same boss and unchanged damage/healing';
  s.quality={droppedEvents:this.lost,complete:this.lost===0,critKnownHits:s.units.reduce((n,u)=>n+u.critKnownHits,0),predictionReady:false};
  return s;
 }
}
