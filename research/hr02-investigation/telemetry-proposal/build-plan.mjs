// Offline generation only: local archived instructions -> inert proposed plan and patch.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),investigation=path.dirname(dir),root=path.resolve(dir,'../../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex');
const native=json('research/hr02-investigation/native-evidence.json');
const contract=json('research/hr02-investigation/telemetry-contract.json');
const metadata=json('research/hr02-investigation/native-metadata.json');
const sites=[];
const x=(name,reg)=>({name,kind:'xmm',reg});
const u=(name,reg,mask)=>({name,kind:'regU32',reg,...(mask===undefined?{}:{mask})});
const p=(name,reg)=>({name,kind:'regPointer',reg});
const m=(name,kind,reg,offset,length)=>({name,kind,reg,offset,...(length===undefined?{}:{length})});
const process='SimpleEnemy.ProcessIncomingDamageHit',resolve='SimpleEnemy.ResolveIncomingDamageAmount',gaze='TreasureSkillDeathGaze30000003.ApplyIncomingDamageBonusIfMarked';
function add(kind,id,ownerFunction,rva,reads=[],extra={}){
 const fn=native.find(n=>n.function===ownerFunction);assert.ok(fn,ownerFunction);
 const index=fn.instructions.findIndex(i=>i.rva===rva);assert.ok(index>=0,rva);
 const guard=[];for(let j=index;j<fn.instructions.length&&guard.length<12;j++){guard.push(...fn.instructions[j].bytes);if(fn.instructions[j].asm==='ret'||fn.instructions[j].asm==='int3')break;}
 const ins=fn.instructions[index];
 sites.push({id,kind,rva,function:ownerFunction,ownerFunction,expectedBytes:guard,
  instruction:ins.asm,source:{file:fn.source,line:ins.sourceLine,instructionOrdinal:ins.instructionOrdinal,sourceSha256:fn.sourceSha256},reads,...extra});
}
add('commit','commit','CombatDamagePipeline.Commit','0xcd60c0',[],{result:x('returnFloat','xmm0')});
add('hit','process-hit',process,'0x583950',[x('requested','xmm1'),u('critical','r8',255),u('useTint','r9',255),m('remainingStackArgumentsRaw','bytes','rsp',0x28,0x28)],{targetReg:'rcx',result:x('returnFloat','xmm0')});
// Core float stages use actual original entries/exits. All require an active Process span.
for(const [id,fn,rva,amountReg,targetReg]of [
 ['resolve',resolve,'0x588330','xmm1','rcx'],
 ['pipeline','SimpleEnemy.ApplyIncomingDamagePipeline','0x56e020','xmm1','rcx'],
 ['incoming','PassiveSkillDispatcher.ModifyIncomingDamage','0x8fe590','xmm1','rcx'],
 ['tear','ElementDebuffDamageRuntime.ApplyTearVulnerability','0xa10f70','xmm1','rcx'],
 ['paralysis','ParalysisBuffRuntime.ApplyParalysisVulnerability','0xa19f10','xmm1','rcx'],
 ['missile-mark','PlannerTableCombatRuntime.ApplyMissileMarkVulnerability','0x8455c0','xmm1','rcx'],
 ['death-gaze',gaze,'0x97ac30','xmm1','rcx'],
 ['shared-positive-clamp','DamageClampRules.ClampPositiveDamageToMinOne','0x4ef640','xmm0',null],
 ['frozen','TalentSkillFrozenDamage64.ApplyIncomingDamageIfFrozen','0x92a9c0','xmm1','rcx'],
 ['debug-resolve','SimpleEnemyIncomingDamageDebug.Resolve','0x5b38e0','xmm1','rcx']
])add('stage',id,fn,rva,[x('amountIn',amountReg)],{targetReg,result:x('amountOut','xmm0'),classification:'native invocation; shared aliases and diagnostic calls require own return RVA'});
const point=(id,owner,rva,reads)=>add('point',id,owner,rva,reads);
point('commit-context-entered','CombatDamagePipeline.Commit','0xcd62ae',[]);
point('commit-context-restored','CombatDamagePipeline.Commit','0xcd63e4',[]);
point('equipment-call',process,'0x583cf9',[p('source','rcx'),x('amountBefore','xmm6')]);
point('equipment-result',process,'0x583cfe',[x('returnedFactor','xmm0'),x('amountBefore','xmm6')]);
point('equipment-join',process,'0x583d02',[x('amountAtJoin','xmm6')]);
point('weapon-hit-call',process,'0x583e01',[p('structResultBuffer','rcx'),p('source','rdx'),p('targetArgument','r8'),p('elementPointer','r9'),x('amountBefore','xmm6')]);
point('weapon-hit-result',process,'0x583e06',[m('hitEffectsRaw','bytes','rax',0,24),m('firstField','f32','rax',0)]);
point('weapon-hit-multiply',process,'0x583e1f',[x('amountBefore','xmm6'),x('firstFieldUsed','xmm1')]);
point('weapon-hit-after',process,'0x583e23',[x('amountAfter','xmm6')]);
point('late-crit-test',process,'0x583ed4',[u('incomingCritical','r14',255)]);
point('late-crit-result',process,'0x583f68',[x('amountBefore','xmm6'),x('returnedFactor','xmm0')]);
point('late-crit-after',process,'0x583f6c',[x('amountAfter','xmm6')]);
point('late-crit-fallback',process,'0x583f7c',[x('amountBefore','xmm6')]);
point('lightning-link-call',process,'0x583fcf',[p('targetArgument','rcx'),p('elementPointer','rdx'),x('amountBefore','xmm6')]);
point('lightning-link-result',process,'0x583fd4',[x('returnedFactor','xmm0'),x('amountBefore','xmm6')]);
point('lightning-link-after',process,'0x583fd8',[x('amountAfter','xmm6')]);
point('falcon-suppression-test',process,'0x584002',[m('suppressionByte','u8','rcx',8)]);
point('falcon-call',process,'0x584026',[p('source','rcx'),p('targetArgument','rdx'),x('amountBefore','xmm6')]);
point('falcon-result',process,'0x58402b',[x('returnedFactor','xmm0'),x('amountBefore','xmm6')]);
point('falcon-join',process,'0x58402f',[x('amountAtJoin','xmm6')]);
point('resolve-result',process,'0x584093',[x('amountOut','xmm0')]);
point('flying-type',resolve,'0x5883c5',[m('monsterTypeCode','u32','rsi',0x330),m('isFlying','u8','rsi',0x341),x('rawAmount','xmm7')]);
point('transfer-result',resolve,'0x588411',[u('damageTransfer','rax',255)]);
point('flying-percent-return',resolve,'0x5884c9',[x('resolvedPercentPoints','xmm0')]);
point('flying-factor-join',resolve,'0x5884ef',[x('factorAtJoin','xmm6'),x('amountBefore','xmm7')]);
point('flying-multiply',resolve,'0x5884ff',[x('factorUsed','xmm6'),x('amountBefore','xmm7')]);
point('flying-after',resolve,'0x588503',[x('amountAtJoin','xmm7')]);
point('gaze-equipped-result',gaze,'0x97accf',[u('equippedResult','rax',255)]);
point('gaze-runtime-gate',gaze,'0x97acfd',[m('enabledByte','u8','rax',8)]);
point('gaze-target-instance',gaze,'0x97adbb',[u('targetInstanceIdBits','rax')]);
point('gaze-mark-compare',gaze,'0x97adc9',[u('targetInstanceIdBits','rax'),m('markedInstanceIdBits','u32','rdx',0)]);
point('gaze-percent-return',gaze,'0x97adf0',[x('resolvedPercentPoints','xmm0')]);
point('gaze-multiply',gaze,'0x97ae06',[x('factorUsed','xmm0'),x('amountBefore','xmm7')]);
point('gaze-applied-result',gaze,'0x97ae0a',[x('amountAfter','xmm0')]);
const frozen='TalentSkillFrozenDamage64.ApplyIncomingDamageIfFrozen';
point('frozen-config-fallback',frozen,'0x92aba7',[]);
point('frozen-percent',frozen,'0x92abaf',[x('percentPoints','xmm0'),x('amountBefore','xmm6')]);
point('frozen-multiply',frozen,'0x92abc4',[x('factorUsed','xmm0'),x('amountBefore','xmm6')]);
point('frozen-applied-result',frozen,'0x92abc8',[x('amountAfter','xmm0')]);
for(const [id,call,ret,reads]of [
 ['buff-a','0x5841fa','0x5841ff',[p('receiver','rcx'),x('amountIn','xmm1')]],
 ['buff-b','0x584240','0x584245',[p('receiver','rcx'),x('amountIn','xmm1')]],
 ['buff-byref','0x5842f5','0x5842fa',[p('receiver','rcx'),m('amountByRef','f32','rdx',0),x('hpArgument','xmm2')]],
 ['boss-clamp','0x584306','0x58430b',[p('targetArgument','rcx'),x('amountIn','xmm1')]]
]){point(id+'-call',process,call,reads);point(id+'-result',process,ret,id==='buff-byref'?[m('amountAfter','f32','rsp',0x34)]:[x('amountOut','xmm0')]);}
point('boss-ratio-result',process,'0x58432d',[x('bossRatio','xmm0')]);
point('boss-ratio-cap',process,'0x584344',[x('bossRatio','xmm6'),m('maxHp','f32','rdi',0x2f8)]);
point('hp-subtract',process,'0x5843aa',[x('hpBefore','xmm0'),x('requested','xmm1')]);
point('hp-stored-before-clamp',process,'0x5843b6',[x('subtractionResult','xmm0'),m('storedHp','f32','rdi',0x378)]);
point('hp-after-clamp',process,'0x5843c3',[m('hpAfterClamp','f32','rdi',0x378)]);
assert.equal(metadata.fields.find(f=>f.class==='SimpleEnemy'&&f.name==='isFlying').offset,0x341);
assert.equal(new Set(sites.map(s=>s.rva)).size,sites.length);
const plan={schema:'hr02.native-stages.v1',activationDefault:false,coverage:'partial',buildHashes:metadata.buildHashes,
 blockers:[
  'No live adapter supplied: Windows x64 XMM extraction, midpoint context and memory-only context/lifetime readers require independent validation.',
 'Adjacent sites are observation addresses, not independent detour slots: a future adapter must prove non-overlapping instrumentation and preserve all registers/flags. Naive Interceptor.attach at every site is not approved.',
  'Fire Mark selected config/equip/mark identity and helper 0x98e2c0 body are unavailable; raw returned HitEffects is observable but ownership/eligibility remains unknown.',
  'Context merge/restore 0xce8bd0, detailed buff/talent eligibility and mark-change events outside a Process span are not reconstructed.',
  'Wrapper 0x58d5d0 entry and interface route resolution are not byte-pinned here; Process return RVA is captured but API naming remains unresolved.',
  'No definitive skipped-branch events: absent stage observations remain unknown; joins and executed sites are retained.',
  'Installation-window / preexisting native frames and non-Process damage routes require coverage validation.'
 ],sites};
fs.writeFileSync(path.join(dir,'research/hr02-telemetry-plan.json'),JSON.stringify(plan,null,2)+'\n');
const prefixes={'process-entry':['process-hit'],'weapon-hit-effects':['weapon-hit'],'incoming-vulnerability':['incoming','tear','paralysis','missile-mark'],'flying-training':['flying','transfer-result'],'hp-commit':['hp-'],'positive-clamp':['shared-positive-clamp'],'resolve-entry':['resolve','debug-resolve','pipeline'],'death-gaze':['death-gaze','gaze'],'falcon-eye':['falcon'],'post-resolver':['buff','boss-'],'other-routes':[]};
const coverage=contract.stages.map(s=>({stage:s.id,status:'partial',requiredSignals:s.signals,planSites:sites.filter(p=>
  (prefixes[s.id]??[s.id]).some(prefix=>p.id.startsWith(prefix))).map(p=>p.id),
  unknownsMustRemainExplicit:true}));
fs.writeFileSync(path.join(dir,'coverage.json'),JSON.stringify({schemaVersion:1,notCaptureComplete:true,coverage,blockers:plan.blockers},null,2)+'\n');
const inputs=['research/combat-research-agent.js','live-agent.js','research/hr02-investigation/native-evidence.json','research/hr02-investigation/native-metadata.json','research/hr02-investigation/telemetry-contract.json'];
// Preserve first-read hashes; concurrent sessions may legitimately change shared files.
if(!fs.existsSync(path.join(dir,'review-base.json')))fs.writeFileSync(path.join(dir,'review-base.json'),JSON.stringify({schemaVersion:1,proposalOnly:true,sharedFilesModified:false,files:inputs.map(file=>({file,sha256:hash(file)})),buildHashes:metadata.buildHashes},null,2)+'\n');
const files=['research/hr02-telemetry-core.mjs','research/hr02-telemetry-plan.json','research/hr02-telemetry-adapter-contract.json','research/hr02-telemetry-README.md','tests/hr02-telemetry.test.mjs'];
if(files.every(f=>fs.existsSync(path.join(dir,f)))){
 let patch='';for(const file of files){const lines=fs.readFileSync(path.join(dir,file),'utf8').trimEnd().split('\n');patch+=`diff --git a/${file} b/${file}\nnew file mode 100644\n--- /dev/null\n+++ b/${file}\n@@ -0,0 +1,${lines.length} @@\n`+lines.map(l=>'+'+l).join('\n')+'\n';}
 fs.writeFileSync(path.join(investigation,'proposed-telemetry.patch'),patch);
}
console.log(JSON.stringify({sites:sites.length,activationDefault:false,coverage:'partial',patchWritten:files.every(f=>fs.existsSync(path.join(dir,f)))}));
