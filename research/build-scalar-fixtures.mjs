import fs from 'node:fs';
import {heroScalarDamage} from '../combat-mechanics.mjs';
const source='research/combat-probe-2026-11-10T00-13-01-775Z.ndjson';
const rows=[],groups={},rejected={};
for(const line of fs.readFileSync(source,'utf8').trim().split('\n')){
 const e=JSON.parse(line);if(e.phase!=='damage-snapshot'||e.displayOnly||e.passiveBaseOnly||!e.targetInputs||!e.independentInputs)continue;
 const s=e.snapshot,t=e.independentInputs;
 if(!['火','雷','毒'].includes(s.element)){rejected[s.element]=(rejected[s.element]||0)+1;continue;}
 const input={element:s.element,attackFlat:s.attackFlatTotal,attackPercentPoints:s.attackPowerPctSum,damagePercentPoints:s.damageBonusPctSum,elementPercentPoints:s.elementDamagePctSum,coefficient:s.skillDamageCoef,normalRateMultiplier:s.normalAttackRateBonusMul,critical:s.isCritical,criticalMultiplier:s.critMul,defense:s.targetDefense,resist01:e.targetInputs.resist01,penetration01:t.penetration01,independentPercentPoints:t.percentPoints,independentFlat:t.flat,conditionalPercentPoints:(e.multipliers||[]).map(m=>m.percentPoints)};
 const actual=s.finalDamage,predicted=heroScalarDamage(input).damage,error=Math.abs(predicted-actual)/Math.max(1,Math.abs(actual));
 const g=groups[s.element]??={count:0,matched:0,maxRelativeError:0};g.count++;g.matched+=error<2e-5?1:0;g.maxRelativeError=Math.max(g.maxRelativeError,error);
 rows.push({id:e.id,ownerId:e.ownerId,input,expectedFinalDamage:actual});
}
const report={source,scope:'All predeclared Fire/Lightning/Poison snapshots; effective upstream stats and modifier percentages only; finalDamage held out. Not hit attribution or full DPS validation.',groups,rejectedUnresolvedElements:rejected};
fs.writeFileSync('samples/live-scalar-fixtures.json',JSON.stringify({buildHashes:JSON.parse(fs.readFileSync('runtime-catalog.json')).hashes,...report,rows},null,2));
fs.writeFileSync('research/scalar-validation.json',JSON.stringify(report,null,2));console.log(report);
