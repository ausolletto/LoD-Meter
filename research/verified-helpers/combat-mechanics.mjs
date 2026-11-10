// Verified scalar stages. Callers must independently supply effective stats and
// every applicable conditional modifier; this does not derive equipment stats.
const finite=(...xs)=>{if(xs.some(x=>!Number.isFinite(x)))throw Error('Finite scalar-stage inputs required');};
export function heroScalarDamage(input){
 const {element,attackFlat,attackPercentPoints,damagePercentPoints,elementPercentPoints,coefficient,normalRateMultiplier,critical,criticalMultiplier,defense,resist01,penetration01,independentPercentPoints,independentFlat,conditionalPercentPoints}=input;
 if(!['火','雷','毒'].includes(element))throw Error('Unresolved element-specific conditional path: '+element);
 finite(attackFlat,attackPercentPoints,damagePercentPoints,elementPercentPoints,coefficient,normalRateMultiplier,criticalMultiplier,defense,resist01,penetration01,independentPercentPoints,independentFlat);
 if(attackFlat<0||coefficient<0||normalRateMultiplier<0||criticalMultiplier<1||typeof critical!=='boolean'||!Array.isArray(conditionalPercentPoints))throw Error('Explicit effective scalar-stage inputs required');
 finite(...conditionalPercentPoints);
 const positive=v=>Math.max(0,v),remaining=1-resist01,penetration=positive(penetration01);
 const attackPower=attackFlat*positive(1+attackPercentPoints/100),afterDamage=attackPower*positive(1+damagePercentPoints/100),afterElement=afterDamage*positive(1+elementPercentPoints/100),base=afterElement*coefficient*normalRateMultiplier;
 const afterEarlyResistance=base*(penetration>0?1:positive(remaining));
 const conditionalMultiplier=conditionalPercentPoints.reduce((n,p)=>n*positive(1+p/100),1),preDefense=afterEarlyResistance*(critical?criticalMultiplier:1)*conditionalMultiplier;
 const defenseMultiplier=1000/(1000+positive(defense));
 const mitigation=penetration>0?positive(defenseMultiplier*remaining+penetration):defenseMultiplier;
 const independentTrueDamage=positive(preDefense*(penetration>0?positive(remaining):1)*independentPercentPoints/100+independentFlat);
 return {attackPower,afterDamage,afterElement,base,afterEarlyResistance,preDefense,independentTrueDamage,ordinaryDamage:preDefense*mitigation,damage:positive(preDefense*mitigation+independentTrueDamage)};
}
export function expectedHeroScalarDamage(input,critRate){finite(critRate);if(critRate<0||critRate>1)throw Error('Crit rate must be0..1');const ordinary=heroScalarDamage({...input,critical:false}),critical=heroScalarDamage({...input,critical:true,conditionalPercentPoints:[...input.conditionalPercentPoints,...(input.criticalOnlyPercentPoints??[])]});return {damage:ordinary.damage*(1-critRate)+critical.damage*critRate,ordinary,critical};}
