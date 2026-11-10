import {castleAttackerFlags,castleIncomingDamageF32,castleHpTransitionF32} from './castle-mechanics.mjs';
import {heroScalarDamage} from './combat-mechanics.mjs';
import fs from 'node:fs';
const finite=(...xs)=>{if(xs.some(x=>!Number.isFinite(x)))throw Error('Finite effective inputs required');};
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
// These are narrow native helper transcriptions, not a universal damage engine.
export const helpers={
 castleAttackerFlags,castleIncomingDamageF32,castleHpTransitionF32,
 heroScalarDamage,
 pointsToMitigationRate(p){finite(p);const v=Math.max(0,p);return v/(100+v);},
 castleMaxHp(base,flat,points){finite(base,flat,points);return Math.max(1,(Math.max(1,base)+flat)*(1+points/100));},
 castleMaxMp(base,flat,points){finite(base,flat,points);return Math.max(1,base*(1+points/100)+flat);},
 castleIncomingDamage(raw,general,elite,melee,ranged,isEliteOrBoss,isRanged){finite(raw,general,elite,melee,ranged);if(typeof isEliteOrBoss!=='boolean'||typeof isRanged!=='boolean')throw Error('Explicit attacker flags required');const special=isEliteOrBoss?elite:isRanged?ranged:melee;return Math.max(0,Math.max(0,raw*(1-helpers.pointsToMitigationRate(general)))*(1-helpers.pointsToMitigationRate(special)));},
 manaRegenPerSecond(maximumMana,speedBonusPercent,maximumManaPercent){finite(maximumMana,speedBonusPercent,maximumManaPercent);return Math.max(0,1+speedBonusPercent/100+Math.max(0,maximumMana)*clamp(maximumManaPercent,0,10)/100);},
 normalAttackInterval(runtimeBaseAPS,applicableSpeedPoints,limit=10){finite(runtimeBaseAPS,applicableSpeedPoints);if(runtimeBaseAPS<=0||!(limit>0))throw Error('Positive base APS and cap required');return 1/Math.min(limit,runtimeBaseAPS*Math.max(0.05,1+applicableSpeedPoints/100));},
 reducedCooldown(base,points){finite(base,points);return base<=0?0:base*Math.max(0.2,1-points/100);},
 defenseMultiplier(defense){finite(defense);return 1000/(1000+Math.max(0,defense));},
 combinedDamageMultiplier(defense,resist,penetration){finite(defense,resist,penetration);return Math.max(0,helpers.defenseMultiplier(defense)*(1-resist)+Math.max(0,penetration));},
 damageBonusPools(attackPower,damagePoints,elementPoints){finite(attackPower,damagePoints,elementPoints);return attackPower*Math.max(0,1+damagePoints/100)*Math.max(0,1+elementPoints/100);},
 positiveDamageFloor(damage){finite(damage);return damage<=0?damage:Math.max(1,damage);},
 summonBaseStats(baseHp,increaseHp,baseAttack,increaseAttack,level){finite(baseHp,increaseHp,baseAttack,increaseAttack,level);if(!Number.isInteger(level))throw Error('Integer summon level required');const n=Math.max(1,level)-1;return {hp:Math.max(1,Math.max(0,baseHp)+Math.max(0,increaseHp)*n),attack:Math.max(0,Math.max(0,baseAttack)+Math.max(0,increaseAttack)*n)};},
 summonTimerProgress(deltaSeconds,attackSpeedPoints){finite(deltaSeconds,attackSpeedPoints);return Math.max(0,deltaSeconds)*Math.max(0.01,1+attackSpeedPoints/100);},
 summonCriticalDamage(damage,criticalMultiplier,executeBonusPoints){finite(damage,criticalMultiplier,executeBonusPoints);return Math.max(0,damage)*Math.max(1,criticalMultiplier)*Math.max(0,1+executeBonusPoints/100);}
};
export function loadMechanics(file=new URL('./mechanics-database.json',import.meta.url)){const db=JSON.parse(fs.readFileSync(file,'utf8'));if(db.schemaVersion!==1||!Array.isArray(db.findings))throw Error('Unsupported mechanics schema');return db;}
export function calculateVerified(db,id,args,buildHashes){
 if(!buildHashes||Object.entries(db.build.hashes).some(([k,v])=>buildHashes[k]!==v))throw Error('Matching game build hashes required');
 const finding=db.findings.find(f=>f.id===id);
 if(!finding||finding.status!=='confirmed'||!finding.calculatorSafe||!helpers[finding.implementation])throw Error('Mechanic is not approved for calculation: '+id);
 if(!Array.isArray(args))throw Error('Positional helper arguments required');
 return {value:helpers[finding.implementation](...args),findingId:id,scope:finding.scope??'Only the documented helper formula',evidence:finding.evidence};
}
