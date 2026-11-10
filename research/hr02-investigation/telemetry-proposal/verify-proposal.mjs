// Offline validation only. Writes exclusively beneath this proposal directory.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(dir,'../../..');
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const plan=json(path.join(dir,'research/hr02-telemetry-plan.json'));
const native=json(path.join(root,'research/hr02-investigation/native-evidence.json'));
const baseline=json(path.join(dir,'review-base.json'));
const sources=new Map();
for(const site of plan.sites){
 const fn=native.find(f=>f.function===site.function);assert.ok(fn,site.id);
 const i=fn.instructions.findIndex(x=>x.rva===site.rva);assert.ok(i>=0,site.id);
 const instruction=fn.instructions[i];
 assert.equal(instruction.asm,site.instruction);assert.equal(instruction.sourceLine,site.source.line);
 assert.equal(instruction.instructionOrdinal,site.source.instructionOrdinal);
 assert.equal(fn.source,site.source.file);assert.equal(fn.sourceSha256,site.source.sourceSha256);
 const guard=[];
 for(let j=i;j<fn.instructions.length&&guard.length<12;j++){
  const ins=fn.instructions[j];
  if(j>i)assert.equal(parseInt(ins.rva,16),parseInt(fn.instructions[j-1].rva,16)+fn.instructions[j-1].bytes.length);
  guard.push(...ins.bytes);if(ins.asm==='ret'||ins.asm==='int3')break;
 }
 assert.deepEqual(site.expectedBytes,guard,site.id);
 if(!sources.has(site.source.file)){
  const absolute=path.join(root,site.source.file);assert.equal(hash(absolute),site.source.sourceSha256);
  sources.set(site.source.file,{sha256:hash(absolute),lines:read(absolute).split(/\r?\n/)});
 }
 assert.ok(sources.get(site.source.file).lines[site.source.line-1].includes('"'+site.rva+'"'),site.id);
}
assert.deepEqual(plan.buildHashes,json(path.join(root,'research/hr02-investigation/native-metadata.json')).buildHashes);
const adapterContract=json(path.join(dir,'research/hr02-telemetry-adapter-contract.json'));
assert.equal(adapterContract.eventSchema,plan.schema);assert.equal(adapterContract.activationDefault,false);
const files=['research/hr02-telemetry-core.mjs','research/hr02-telemetry-plan.json','research/hr02-telemetry-adapter-contract.json','research/hr02-telemetry-README.md','tests/hr02-telemetry.test.mjs'];
let expectedPatch='';
for(const file of files){
 const lines=read(path.join(dir,file)).trimEnd().split('\n');
 expectedPatch+=`diff --git a/${file} b/${file}\nnew file mode 100644\n--- /dev/null\n+++ b/${file}\n@@ -0,0 +1,${lines.length} @@\n`+lines.map(l=>'+'+l).join('\n')+'\n';
}
const patch=path.join(dir,'../proposed-telemetry.patch');assert.equal(read(patch),expectedPatch);
const destinations=files.map(file=>({file,alreadyExistsInWorkspace:fs.existsSync(path.join(root,file))}));
assert.ok(destinations.every(x=>!x.alreadyExistsInWorkspace),'Proposed add-file destination collision; integration review required');
const syntax=[];
for(const file of ['build-plan.mjs','verify-proposal.mjs','research/hr02-telemetry-core.mjs','tests/hr02-telemetry.test.mjs']){
 const result=spawnSync(process.execPath,['--check',path.join(dir,file)],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);syntax.push(file);
}
const run=spawnSync(process.execPath,['--test',path.join(dir,'tests/hr02-telemetry.test.mjs')],{encoding:'utf8'});
fs.writeFileSync(path.join(dir,'tests.tap'),run.stdout+(run.stderr||''));assert.equal(run.status,0,run.stdout+run.stderr);
const match=run.stdout.match(/^# tests (\d+)$/m);assert.ok(match);
const inputs=baseline.files.map(x=>({...x,currentSha256:hash(path.join(root,x.file)),unchanged:x.sha256===hash(path.join(root,x.file))}));
// Other sessions may change live-agent.js. Report shared changes; never overwrite or refresh that baseline.
const changed=inputs.filter(x=>!x.unchanged);assert.ok(changed.every(x=>['live-agent.js','research/combat-research-agent.js'].includes(x.file)),'Pinned evidence changed');
const sortedSites=[...plan.sites].sort((a,b)=>parseInt(a.rva,16)-parseInt(b.rva,16));
const closeSites=[];
for(let i=1;i<sortedSites.length;i++){
 const a=sortedSites[i-1],b=sortedSites[i],distance=parseInt(b.rva,16)-parseInt(a.rva,16);
 if(distance<16)closeSites.push({first:a.id,firstRva:a.rva,second:b.id,secondRva:b.rva,byteDistance:distance});
}
const validation={schemaVersion:1,validatedAt:new Date().toISOString(),status:'offline-proposal-checks-passed',
 nativeAdapterVerified:false,liveWorkPerformed:false,patchApplied:false,productionChanges:[],
 tests:{passed:Number(match[1]),failed:0,log:'tests.tap',execution:'Node built-in test runner; pure JavaScript mock adapter only'},
 syntaxChecked:syntax,bytePinnedSiteCount:plan.sites.length,
 sourceReferences:[...sources].map(([file,s])=>({file,sha256:s.sha256})),
 sourceLineAndInstructionOrdinalChecks:'passed for all sites',patch:{sha256:hash(patch),addFileCount:files.length,destinations},
 inputs,sharedInputChangesObserved:changed.map(x=>x.file),
 closeSitePairs:closeSites,closeSitesWarning:'Distances are diagnostics only, not a proof of valid detour footprints; no live registration is allowed by this report.',
 limitations:['No native adapter or ABI/hook validation','No runtime context/eligibility/config proof','Mock data is not game evidence','Partial coverage cannot resolve ownership or authorize mechanics corrections']};
fs.writeFileSync(path.join(dir,'validation.json'),JSON.stringify(validation,null,2)+'\n');
const outputFiles=['build-plan.mjs','verify-proposal.mjs','coverage.json','review-base.json','validation.json','tests.tap',...files,'../TELEMETRY_PATCH_REVIEW.md','../proposed-telemetry.patch'];
fs.writeFileSync(path.join(dir,'artifact-manifest.json'),JSON.stringify({schemaVersion:1,files:outputFiles.map(file=>({file,sha256:hash(path.join(dir,file))}))},null,2)+'\n');
console.log(JSON.stringify({passed:Number(match[1]),sites:plan.sites.length,patchFiles:files.length,sharedInputChangesObserved:validation.sharedInputChangesObserved,liveWorkPerformed:false,patchApplied:false}));
