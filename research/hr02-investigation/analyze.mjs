// HR02 offline only. No game access, hooks, dependencies, or writes outside this directory.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const out=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(out,'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const ndjson=p=>read(p).trim().split(/\r?\n/).map(JSON.parse);
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const write=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n');
const writeRows=(name,rows)=>fs.writeFileSync(path.join(out,name),rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
const ep='research/hr02-evidence/';
const summary=json(ep+'summary.json');
const rawFile=summary.source, raw=ndjson(rawFile);
assert.equal(hash(rawFile),summary.sourceSha256);
const pairs=ndjson(ep+'pairs.ndjson'), failures=ndjson(ep+'mismatches.ndjson'), unpaired=ndjson(ep+'unpaired-damage.ndjson');
assert.equal(pairs.length,12103); assert.equal(failures.length,2145); assert.equal(unpaired.length,1865);
assert.deepEqual(pairs.filter(p=>!p.prediction.matched),failures);
const checks=[];
const check=(id,details)=>checks.push({id,status:'pass',...details});
const groups=(rows,key)=>{const m=new Map();for(const r of rows){const k=key(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r);}return [...m].map(([key,rows])=>({key,rows}));};
const near2=p=>!p.prediction.matched&&Math.abs(p.prediction.actualOverPredicted-2)<=.0002;
const uncapped=p=>!p.prediction.hpLimited&&p.damageEvent.amount<p.hitInputEvent.hp;
const label=p=>[p.source,p.element,p.callerScope,p.preparedElement].join('|');
const f=Math.fround;
const projections=[];
const projectileByTrace=new Map(raw.filter(e=>e.phase==='projectile-input').map(e=>[e.traceId,e]));
const rawMap=new Map(raw.map((e,i)=>[e.id,{e,line:i+1}]));
for(const p of pairs){
 const l=p.sourceLocators;
 for(const [field,line] of [['preparedEvent',l.preparedLine],['hitInputEvent',l.hitInputLine],['damageEvent',l.damageLine]])assert.deepEqual(raw[line-1],p[field]);
 const h=p.hitInputEvent,a=p.damageEvent.amount;
 const pred=Math.min(h.hp,Math.max(1,p.preparedEvent.damage*h.incomingVulnerabilityMultiplier)*h.frozenMultiplier);
 assert.equal(pred,p.prediction.amount); assert.equal(Math.abs(pred-a)<=Math.max(8,a*1e-5),p.prediction.matched);
 const approximateRequest=f(f(p.preparedEvent.damage*h.incomingVulnerabilityMultiplier)*h.frozenMultiplier);
 const fpDelta=Math.max(0,h.hp-Math.max(0,f(h.hp-approximateRequest)));
 const projectile=projectileByTrace.get(p.preparedEvent.parentTraceId);
 projections.push({pairId:p.pairId,group:label(p),traceId:p.traceId,enemyLifeId:p.enemyLifeId,sourceLocators:l,
  legacyMatched:p.prediction.matched,nearDouble:near2(p),hpLimited:p.prediction.hpLimited,actual:a,prepared:p.preparedEvent.damage,
  incoming:h.incomingVulnerabilityMultiplier,frozen:h.frozenMultiplier,preparedCritical:p.preparedEvent.critical,
  residual:p.prediction.residualActualMinusPredicted,ratio:p.prediction.actualOverPredicted,
  float32ApproximateBaselineDelta:fpDelta,float32ApproximateBaselineMatches:Math.abs(fpDelta-a)<=Math.max(8,a*1e-5),
  projectileInput:projectile?{eventId:projectile.id,line:rawMap.get(projectile.id).line,outgoing:projectile.outgoingDamageForValidation,equalsPrepared:projectile.outgoingDamageForValidation===p.preparedEvent.damage}:null,
  conclusion:'Recorded diagnostic only; omitted branch inputs unknown. No correction applied.'});
}
for(const u of unpaired)assert.deepEqual(raw[u.line-1],u.event);
check('source-pin-and-all-payload-locators',{pairs:12103,payloadComparisons:36309,unpairedPayloadComparisons:1865,sha256:hash(rawFile)});
check('legacy-model-and-failure-subset',{matched:pairs.filter(p=>p.prediction.matched).length,mismatched:failures.length});
assert.equal(raw.filter(e=>e.kind==='damage').length,pairs.length+unpaired.length);
assert.equal(raw.filter(e=>e.kind==='loss').length,0);
check('complete-damage-partition',{damage:13968,paired:12103,unpaired:1865,loss:0});
writeRows('pair-audit.ndjson',projections);
writeRows('unpaired-audit.ndjson',unpaired.map(u=>({eventId:u.event.id,line:u.line,reason:u.reason,source:u.event.source,element:u.event.element,traceId:u.event.researchTraceId,enemyLifeId:u.event.enemyLifeId,actual:u.event.amount,hasPrepared:u.hasPrepared,hasHitInput:u.hasHitInput,traceChain:u.traceChain,status:'unresolved-route'})));
const partitions=groups(pairs,label).map(g=>({group:g.key,count:g.rows.length,matched:g.rows.filter(p=>p.prediction.matched).length,mismatched:g.rows.filter(p=>!p.prediction.matched).length,nearDouble:g.rows.filter(near2).length,hpLimited:g.rows.filter(p=>p.prediction.hpLimited).length,
 subgroups:groups(g.rows,p=>JSON.stringify({incoming:p.hitInputEvent.incomingVulnerabilityMultiplier,frozen:p.hitInputEvent.frozenMultiplier,preparedCritical:p.preparedEvent.critical})).map(s=>({key:JSON.parse(s.key),count:s.rows.length,matched:s.rows.filter(p=>p.prediction.matched).length,nearDouble:s.rows.filter(near2).length,uncappedRatioMin:Math.min(...s.rows.filter(uncapped).map(p=>p.prediction.actualOverPredicted)),uncappedRatioMax:Math.max(...s.rows.filter(uncapped).map(p=>p.prediction.actualOverPredicted))}))}));
write('partitions.json',partitions);
const fire=pairs.filter(p=>p.source==='normal'&&p.element==='火');
const fireRows=fire.map(p=>{
 const descendants=raw.slice(p.sourceLocators.hitInputLine,p.sourceLocators.damageLine-1).filter(e=>e.kind==='damage'&&e.enemyLifeId===p.enemyLifeId);
 const firstChildInput=raw.slice(p.sourceLocators.hitInputLine,p.sourceLocators.damageLine-1).find(e=>e.phase==='hit-input'&&e.enemyLifeId===p.enemyLifeId);
 return {pairId:p.pairId,sourceLocators:p.sourceLocators,ratio:p.prediction.actualOverPredicted,matched:p.prediction.matched,hpLimited:p.prediction.hpLimited,actualEqualsEntryHp:p.damageEvent.amount===p.hitInputEvent.hp,frozen:p.hitInputEvent.frozenMultiplier,preparedCritical:p.preparedEvent.critical,sameTargetNestedEvents:descendants.map(e=>({id:e.id,line:rawMap.get(e.id).line,amount:e.amount,traceId:e.researchTraceId})),projectile:projections.find(x=>x.pairId===p.pairId).projectileInput,
 firstChildInput:firstChildInput?{id:firstChildInput.id,line:rawMap.get(firstChildInput.id).line,hp:firstChildInput.hp,entryHpDrop:p.hitInputEvent.hp-firstChildInput.hp,equalsParentExclusiveDamage:p.hitInputEvent.hp-firstChildInput.hp===p.damageEvent.amount}:null};
});
writeRows('normal-fire-audit.ndjson',fireRows);
const targets=groups(pairs,p=>p.enemyLifeId).map(g=>({enemyLifeId:g.key,total:g.rows.length,nearDouble:g.rows.filter(near2).length,uncappedMatches:g.rows.filter(p=>uncapped(p)&&p.prediction.matched).length,nearDoubleIds:g.rows.filter(near2).map(p=>p.pairId),uncappedMatchIds:g.rows.filter(p=>uncapped(p)&&p.prediction.matched).map(p=>p.pairId)}));
write('target-contrasts.json',targets);
const frozen2=failures.filter(p=>near2(p)&&p.hitInputEvent.frozenMultiplier!==1);
const fireStats={total:fire.length,matches:fire.filter(p=>p.prediction.matched).map(p=>({id:p.pairId,hpLimited:p.prediction.hpLimited,lines:p.sourceLocators})),failures:fire.filter(p=>!p.prediction.matched).length,
 uncapped:fire.filter(uncapped).length,uncappedRatioMin:Math.min(...fire.filter(uncapped).map(p=>p.prediction.actualOverPredicted)),uncappedRatioMax:Math.max(...fire.filter(uncapped).map(p=>p.prediction.actualOverPredicted)),
 frozenBuckets:groups(fire,p=>p.hitInputEvent.frozenMultiplier).map(g=>({frozen:g.key,count:g.rows.length,mismatches:g.rows.filter(p=>!p.prediction.matched).length})),
 sameTargetNestedCount:fireRows.filter(p=>p.sameTargetNestedEvents.length).length,
 firstChildEntryHpDropEqualsParent:fireRows.filter(p=>p.firstChildInput?.equalsParentExclusiveDamage).length,
 projectileEqualsPrepared:fireRows.filter(p=>p.projectile?.equalsPrepared).length};
const tests={source:rawFile,checks,nearDoubleTotal:failures.filter(near2).length,nearDoubleWithNonidentityFrozen:frozen2.length,nearDoubleFrozenExamples:frozen2.slice(0,3).map(p=>({id:p.pairId,lines:p.sourceLocators,frozen:p.hitInputEvent.frozenMultiplier})),normalFire:fireStats,
 float32Approximation:{warning:'Approximation only: individual vulnerability stage rounding and omitted stages are unavailable.',matched:projections.filter(p=>p.float32ApproximateBaselineMatches).length,mismatched:projections.filter(p=>!p.float32ApproximateBaselineMatches).length,legacyFailuresNowMatching:projections.filter(p=>!p.legacyMatched&&p.float32ApproximateBaselineMatches).length},
 targetContrasts:{total:targets.length,withNearDouble:targets.filter(t=>t.nearDouble).length,withBothNearDoubleAndUncappedMatch:targets.filter(t=>t.nearDouble&&t.uncappedMatches).length,uncappedBaselineMatches:pairs.filter(p=>uncapped(p)&&p.prediction.matched).length},
 unpaired:groups(unpaired,u=>JSON.stringify({source:u.event.source,element:u.event.element,reason:u.reason,hasPrepared:u.hasPrepared,hasHitInput:u.hasHitInput,caller:u.traceChain.at(-1)?.function??null})).map(g=>({key:JSON.parse(g.key),count:g.rows.length,first:g.rows[0].event.id,last:g.rows.at(-1).event.id})),
 noEmpiricalCorrection:true};
write('offline-tests.json',tests);
const native=json(ep+'native-context.json').functions;
const extra=json('research/native-functions.json').filter(f=>['0x8fe590','0x92a9c0','0x54c990','0x95f5b0','0x5b38e0','0xce2cf0'].includes(f.rva));
const methods=[...native,...extra];
const nativeLines=read(ep+'native-context.json').split(/\r?\n/);
const mainLines=read('research/native-functions.json').split(/\r?\n/);
const sources=[];
for(const m of methods){
 const source=native.includes(m)?ep+'native-context.json':'research/native-functions.json';
 const lines=native.includes(m)?nativeLines:mainLines;
 const fnStart=lines.findIndex((l,i)=>l.trim()===`"rva": "${m.rva}",`&&lines[i+1]?.trim()===`"name": "${m.name}",`);
 assert.ok(fnStart>=0);
 const instructionStart=lines.findIndex((l,i)=>i>fnStart&&l.trim()==='"instructions": [');
 const instructions=m.instructions.map((ins,index)=>({...ins,instructionOrdinal:index+1,sourceLine:lines.findIndex((l,i)=>i>instructionStart&&l.trim()===`"rva": "${ins.rva}",`)+1}));
 const filename=`${m.class}.${m.name}.asm.txt`;
 fs.writeFileSync(path.join(out,filename),instructions.map(i=>`${i.instructionOrdinal} ${i.rva} ${i.asm}${i.target?' -> '+i.target:''}${i.constant?' CONST '+JSON.stringify(i.constant):''} [${source}:${i.sourceLine}]`).join('\n')+'\n');
 sources.push({function:m.class+'.'+m.name,rva:m.rva,source,sourceSha256:hash(source),sourceLine:fnStart+1,parameters:m.parameters,returns:m.returns,instructions});
}
write('native-evidence.json',sources);
const inputs=[ep+'HR02_HANDOFF.md',ep+'summary.json',ep+'groups.json',ep+'examples.json',ep+'archive-notes.json',ep+'next-analysis.json',ep+'native-context.json',ep+'pairs.ndjson',ep+'mismatches.ndjson',ep+'unpaired-damage.ndjson',rawFile,'research/native-catalog.json','research/native-functions.json','research/native-byte-validation.json','research/combat-research-agent.js','research/resolved-callees.json','live-agent.js'];
const archived=json(ep+'archive-notes.json').sourceHashes;
for(const file of inputs)if(archived[file])assert.equal(hash(file),archived[file],file+' no longer matches pinned input');
write('input-manifest.json',{buildHashes:summary.buildHashes,inputs:inputs.map(file=>({file,sha256:hash(file)})),boundary:'Only HR02 offline artifacts written. No active state inspected or modified.'});
console.log(JSON.stringify(tests,null,2));
