// Verify only offline HR02 artifacts. Every write remains beneath this directory.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(dir,'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const local=name=>json('research/hr02-investigation/'+name);
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const checks=[];
const check=(name,details={})=>checks.push({name,status:'pass',...details});
const manifest=local('input-manifest.json');
for(const i of manifest.inputs)assert.equal(hash(i.file),i.sha256,i.file);
check('all-inspected-inputs-unchanged',{count:manifest.inputs.length});
const native=local('native-evidence.json'),cache=new Map();
let instructions=0,calls=0;
for(const fn of native){
 if(!cache.has(fn.source))cache.set(fn.source,read(fn.source).split(/\r?\n/));
 const lines=cache.get(fn.source);assert.equal(hash(fn.source),fn.sourceSha256);
 for(const i of fn.instructions){
  assert.equal(lines[i.sourceLine-1].trim(),`"rva": "${i.rva}",`);
  assert.equal(lines[i.sourceLine].trim(),`"asm": ${JSON.stringify(i.asm)},`);
  if(i.bytes[0]===0xe8&&i.bytes.length===5){const rel=Buffer.from(i.bytes).readInt32LE(1);assert.equal(parseInt(i.rva)+5+rel,parseInt(i.target));calls++;}
  instructions++;
 }
}
check('native-source-lines-and-relative-call-targets',{functions:native.length,instructions,calls});
const find=(fn,rva)=>native.find(n=>n.function===fn).instructions.find(i=>i.rva===rva);
for(const [rva,target] of [['0x58869f','0x8fe590'],['0x5886c5','0x97ac30'],['0x5886cc','0x4ef640'],['0x5886e0','0x92a9c0']])assert.equal(find('SimpleEnemy.ResolveIncomingDamageAmount',rva).target,target);
assert.equal(find('WeaponSkillSpecialRuntime.ModifyIncomingDamage','0x95f5b0').asm,'movaps xmm0, xmm1');
assert.equal(find('WeaponSkillSpecialRuntime.ModifyIncomingDamage','0x95f5b3').asm,'ret');
assert.equal(find('SimpleEnemy.ProcessIncomingDamageHit','0x5843aa').asm,'subss xmm0, xmm1');
assert.equal(find('TreasureSkillDeathGaze30000003.ApplyIncomingDamageBonusIfMarked','0x97ade6').asm,'mov ecx, 0x1c9c383');
assert.equal(parseInt('0x1c9c383'),30000003);
check('native-stage-order-and-conditional-model-premises');
const ledger=local('evidence-ledger.json'),raw=read(ledger.source).trim().split(/\r?\n/).map(JSON.parse);
const schema=local('evidence-ledger.schema.json');
for(const e of ledger.entries){
 for(const key of schema.properties.entries.items.required)assert.ok(key in e,e.id+' '+key);
 assert.ok(schema.properties.entries.items.properties.status.enum.includes(e.status));
 assert.equal(e.integration.independentDps,false);assert.equal(e.integration.optimizerEligible,false);
 assert.ok(e.evidence.length);
 for(const ref of e.evidence){
  if(ref.kind==='event')assert.equal(raw[ref.line-1].id,ref.eventId);
  if(ref.kind==='native'){
   const a=find(ref.function,ref.rvaStart),b=find(ref.function,ref.rvaEndInclusive);
   assert.equal(a.sourceLine,ref.lineStart);assert.equal(b.sourceLine,ref.lineEnd);
   assert.equal(a.instructionOrdinal,ref.instructionStart);assert.equal(b.instructionOrdinal,ref.instructionEnd);
  }
  if(ref.kind==='analysis')assert.ok(fs.existsSync(path.join(root,ref.source)));
 }
}
check('classified-ledger-and-exact-evidence-references',{findings:ledger.entries.length});
const configs=local('config-evidence.json'),configManifest=json('research/data-config-manifest.json');
for(const c of configs){
 assert.equal(hash(c.source),c.sha256);
 const m=configManifest.find(m=>m.file.replaceAll('\\','/')===c.source);assert.ok(m);assert.equal(m.sha256,c.sha256);
 assert.deepEqual(json(c.source)[c.rowIndex],c.row);
 assert.equal(read(c.source).split(/\r?\n/)[c.line-1].trim(),`"Id": ${JSON.stringify(c.row.Id)},`);
 if(c.loadedDictionaryEvidence)for(const key of ['Id','GroupId','EffectType','EffectParam'])assert.equal(c.row[key],c.loadedDictionaryEvidence.row[key]);
}
check('extracted-config-hashes-and-loaded-raw-parameters',{rows:configs.length});
const tests=local('offline-tests.json');
assert.equal(tests.normalFire.firstChildEntryHpDropEqualsParent,428);
assert.equal(tests.normalFire.projectileEqualsPrepared,433);
assert.equal(tests.normalFire.matches.length,4);
assert.equal(tests.nearDoubleTotal,1528);
assert.equal(tests.targetContrasts.withBothNearDoubleAndUncappedMatch,0);
assert.equal(tests.targetContrasts.uncappedBaselineMatches,9806);
assert.equal(tests.float32Approximation.legacyFailuresNowMatching,0);
const u=read('research/hr02-investigation/unpaired-audit.ndjson').trim().split('\n').map(JSON.parse);
assert.equal(u.filter(e=>!e.hasHitInput).length,21);assert.ok(u.filter(e=>!e.hasHitInput).every(e=>e.line<50));
assert.equal(u.filter(e=>e.line<79).length,22);
check('discriminating-trace-results');
const patch=fs.readFileSync(path.join(dir,'proposed-integration.patch'),'utf8');
for(const block of patch.split('diff --git ').slice(1)){
 const lines=block.trimEnd().split('\n');
 const p=lines[0].split(' b/')[1];assert.ok(['research/terminal-stage-diagnostic.mjs','tests/terminal-stage-diagnostic.test.mjs'].includes(p));
 const start=lines.findIndex(l=>l.startsWith('@@ '));
 const content=lines.slice(start+1).map(l=>{assert.ok(l.startsWith('+'));return l.slice(1);}).join('\n')+'\n';
 assert.equal(content,fs.readFileSync(path.join(dir,'proposed',p),'utf8'));
 const count=Number(lines[start].match(/\+1,(\d+)/)[1]);assert.equal(count,lines.length-start-1);
}
check('unapplied-add-file-patch-matches-proposal');
for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.json')))local(name);
check('json-artifacts-parse');
const result={success:true,checks,liveEvidenceCollected:false,productionOrSharedIntegrationApplied:false,remainingBlocker:'Missing per-hit branch/state/caller/HP-write telemetry; live experiments stopped.',scope:'All verification and new files restricted to research/hr02-investigation.'};
fs.writeFileSync(path.join(dir,'validation.json'),JSON.stringify(result,null,2)+'\n');
const files=[];
const walk=d=>{for(const entry of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,entry.name);if(entry.isDirectory())walk(p);else if(entry.name!=='artifact-manifest.json')files.push({file:path.relative(root,p).replaceAll('\\','/'),bytes:fs.statSync(p).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')});}};
walk(dir);fs.writeFileSync(path.join(dir,'artifact-manifest.json'),JSON.stringify({schemaVersion:1,files},null,2)+'\n');
console.log(JSON.stringify(result,null,2));
