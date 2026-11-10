// Binary32 stages transcribed from the HR01 SSE scalar instruction sequences.
const f=Math.fround;
function number(x){if(!Number.isFinite(x)||!Number.isFinite(f(x)))throw Error('Finite binary32 input required');return f(x);}
export function castleIncomingDamageF32(raw,general,elite,melee,ranged,isEliteOrBoss,isRanged){
 if(typeof isEliteOrBoss!=='boolean'||typeof isRanged!=='boolean')throw Error('Explicit observed attacker flags required');
 [raw,general,elite,melee,ranged]=[raw,general,elite,melee,ranged].map(number);
 const rate=p=>{p=Math.max(0,p);return p>0?f(p/f(p+100)):0;};
 const special=isEliteOrBoss?elite:isRanged?ranged:melee;
 return Math.max(0,f(Math.max(0,f(raw*f(1-rate(general))))*f(1-rate(special))));
}
export function castleHpTransitionF32(base,flat,points,previousHp,previousMax,fillToFull){
 if(typeof fillToFull!=='boolean')throw Error('Explicit fillToFull required');
 [base,flat,points,previousHp,previousMax]=[base,flat,points,previousHp,previousMax].map(number);
 const maxHp=Math.max(1,f(f(Math.max(1,base)+flat)*f(f(points/100)+1)));
 const hp=fillToFull?maxHp:Math.min(maxHp,Math.max(0,f(maxHp*(previousMax>0?f(previousHp/previousMax):1))));
 if(!Number.isFinite(maxHp)||!Number.isFinite(hp))throw Error('Binary32 overflow outside supported profile');
 return {maxHp,hp};
}
export function castleAttackerFlags({enemyValid,monsterRare,isRanged,enhancementPresent,isEnhanced}){
 if(typeof enemyValid!=='boolean')throw Error('Explicit Unity enemy validity required');
 if(!enemyValid)return {isEliteOrBoss:false,isRanged:false};
 if(!Number.isInteger(monsterRare)||monsterRare<-2147483648||monsterRare>2147483647||typeof isRanged!=='boolean')throw Error('Observed rarity and ranged flag required');
 if(monsterRare>=2)return {isEliteOrBoss:true,isRanged};
 if(typeof enhancementPresent!=='boolean'||(enhancementPresent&&typeof isEnhanced!=='boolean'))throw Error('Observed enhancement fallback required');
 return {isEliteOrBoss:enhancementPresent&&isEnhanced,isRanged};
}
