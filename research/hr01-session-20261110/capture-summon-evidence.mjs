import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const outDir = new URL('./', import.meta.url);
// This initial capture writer must not replace later component/caller integration.
const existingFindings = new URL('findings.json', outDir);
if (fs.existsSync(existingFindings) && JSON.parse(fs.readFileSync(existingFindings, 'utf8')).findings.some(f => f.id === 'castle.summon-component-composition-7008-7011-7013')) {
  throw Error('Later component/caller evidence exists. Preserve it; use a new capture artifact instead of rerunning the initial findings writer.');
}
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (name, value) => fs.writeFileSync(new URL(name, outDir), JSON.stringify(value, null, 2));
const active = read('research/hr01-manual-active.json');
assert.equal(active.hooks.installed, 13);
const catalog = read('research/followup-catalog.json');
const cls = catalog.classes.find(c => c.name === 'SummonUnit');
for (const hook of active.hooks.summonHooks) assert.equal(cls.methods.find(m => m.name === hook.name)?.rva, hook.rva);
const bytes = fs.readFileSync(active.dir + '/events.ndjson');
const raw = bytes.subarray(0, bytes.lastIndexOf(10) + 1);
const events = raw.toString().trim().split('\n').map(JSON.parse);
const errors = events.filter(e => e.kind === 'observer-error');
assert.equal(errors.length, 0);
assert.deepEqual(active.errors, []);
const changedFields = (before, after) => Object.keys(before).filter(k => before[k] !== after[k]);
const life = events.filter(e => e.kind === 'summon-lifecycle').map(e => ({
  seq:e.seq, at:e.at, action:e.action, beforeIdentity:e.summon, afterIdentity:e.summonAfter,
  totalChangedFields:changedFields(e.before.total,e.after.total), equipmentChangedFields:changedFields(e.before.equipment,e.after.equipment)
}));
const started = new Map(), paired = [], counts = {};
for(const e of life) {
  const s=e.afterIdentity, group=String(s.summonId)+':'+String(s.sourceHeroId);
  const c=counts[group]??={summonId:s.summonId,sourceHeroId:s.sourceHeroId,actions:{},equipmentChanges:0,totalChanges:0,pairedLifetimes:0};
  c.actions[e.action]=(c.actions[e.action]??0)+1;
  c.equipmentChanges+=Number(e.equipmentChangedFields.length>0);c.totalChanges+=Number(e.totalChangedFields.length>0);
  const key=s.object+':'+s.generation;
  if(e.action==='Init')started.set(key,e);
  if(e.action==='OnDisable'&&started.has(key)) {
    const init=started.get(key);started.delete(key);
    assert.equal(init.afterIdentity.summonId,s.summonId);
    assert.equal(init.afterIdentity.sourceHeroId,s.sourceHeroId);
    paired.push({object:s.object,generation:s.generation,summonId:s.summonId,sourceHeroId:s.sourceHeroId,initSeq:init.seq,disableSeq:e.seq});c.pairedLifetimes++;
  }
}
const nestedContributors=events.filter(e=>e.kind==='contributor'&&e.summonContext?.length);
const fixture={schemaVersion:1,taskId:'HR01',capturedAt:new Date().toISOString(),source:active.dir+'/events.ndjson',readPrefixSha256:crypto.createHash('sha256').update(raw).digest('hex'),readBytes:raw.length,window:{start:events[0].at,end:events.at(-1).at},buildHashes:active.hashes,hooks:active.hooks.summonHooks,counts,pairedLifetimes:paired,lifecycle:life,nestedContributorSeqs:nestedContributors.map(e=>e.seq),observerErrors:errors};
write('summon-capture.json',fixture);
const ids=['7008','7011','7013'];
for(const id of ids) assert.ok(paired.some(p=>p.summonId===id),'Missing paired lifecycle '+id);
assert.equal(nestedContributors.length,0);
assert.ok(life.every(e=>e.equipmentChangedFields.length===0));
assert.ok(life.every(e=>e.totalChangedFields.length===0));
const result={
  schemaVersion:1,taskId:'HR01',producer:'hr01-session-20261110',generatedAt:fixture.capturedAt,
  compatibility:{buildHashes:active.hashes,addressConvention:'RVA relative to GameAssembly.dll',evidenceSchema:'Existing mechanics-database finding shape; integration must explicitly review scope.',calculatorExecutable:false},
  findings:[{
    id:'castle.live-summon-boundaries-7008-7011-7013',topic:'castle',status:'confirmed',gameIds:[7008,7011,7013],gameIdNamespace:'SummonUnit._summonId (runtime numeric strings)',
    statement:'During the captured lifecycle callbacks for summons7008/7011/7013, Castle Total and EquipmentTotal did not change, and no Castle contributor callback was nested inside the instrumented SummonUnit callbacks. Paired Init-to-OnDisable lifetimes identify actual spawned/despawned instances. This confirms the measured boundaries only; it does not prove all summon-related contributions are absent.',
    formula:'For every retained lifecycle callback: after.Total[field]=before.Total[field] and after.EquipmentTotal[field]=before.EquipmentTotal[field].',
    condition:'Observed existing lineup; summon7008 sourceHeroId1031,7011 sourceHeroId1014,7013 sourceHeroId1012; Init/OnEnable/OnDisable/RecycleNow instrumented. No forced spawns or gameplay writes.',
    evidence:[{kind:'live-observation',file:'research/hr01-session-20261110/summon-capture.json'},{kind:'runtime-metadata',file:'research/followup-catalog.json',class:'SummonUnit',functions:active.hooks.summonHooks},{kind:'observer-source',file:'research/hr01-manual-agent.js',function:'installManualHr01'}],
    conflicts:['Zero immediate delta is not proof of absent component or absent deferred registration. OnEnable can expose identity retained from a previous pooled lifetime; use post-Init identity and generation for pairing.'],
    reproducibleTest:'Keep lineup and gear unchanged and observe combat through Init and OnDisable of each summon ID. Pair object+Init generation, compare all12 pool fields across callbacks, and inspect nested contributor events. Extend with component/caller inspection before a universal exclusion rule.',calculatorSafe:false
  }],
  unknowns:[{id:'castle.summon-global-eligibility',status:'unverified',question:'Do any summon types or deferred/owner-level paths register a Castle contribution outside these boundaries?',resolvingTest:'Inspect actual summon GameObject HeroStatSystem/resolver composition and spawn caller scopes; cover additional summon IDs without treating no event as universal exclusion.'},{id:'castle.damaged-maxhp-live',status:'unverified',reason:'Combat roster lock and no captured maxHP change starting below full HP.',evidence:'research/hr01-natural-damaged-test.json'}],
  validation:{errors:0,archivedRvasMatched:4,pairedLifetimes:paired.length,totalAndEquipmentUnchanged:true,nestedContributorEvents:0},
  integrationNotes:['Preserve existing confirmed native binary32 HP/mitigation helpers.','Do not turn this observation into a universal summon exclusion rule.','This session does not write shared mechanics databases after parallel-session coordination instruction.']
};
write('findings.json',result);
write('checkpoint.json',{taskId:'HR01',phase:'summon_lifecycle_observer_running',updatedAt:fixture.capturedAt,observer:{pid:active.pid,directory:active.dir,startedAt:active.startedAt,autoStopAt:active.autoStopAt},findings:'research/hr01-session-20261110/findings.json',remaining:result.unknowns,nextTest:'Extend summon observation with source/caller or component verification; no additional unchanged60second run needed for these three IDs.',git:{repositoryDetected:false,committed:false},sharedDatabaseUpdates:false});
fs.writeFileSync(new URL('REPORT.md',outDir),`# HR01 session result\n\nConfirmed observation: ${paired.length} paired summon lifetimes across IDs7008 (source1031),7011 (source1014),7013 (source1012). All retained Init/OnEnable/OnDisable/RecycleNow callbacks preserved all12 fields of both Castle pools; no nested Castle contributor event occurred. Full data and exact sequence references are in summon-capture.json; structured findings in findings.json.\n\nThis does not confirm universal summon exclusion. Deferred registration, owner-level effects, component composition and other summon types remain unverified. Archived runtime RVAs matched all4 installed hooks; no observer errors. Build hashes are mandatory compatibility requirements.\n\nThe damaged-Castle trial remains inconclusive: brief HP dips occurred, but none coincided with a maximum-HP change. Roster changes are blocked during combat. Native binary32 formulas retain their prior evidence status.\n\nNext HR01 work: inspect summon component/caller coverage before requesting another spawn test; isolate rarity1 parent-enhanced and rarity2 attacker cases. No other HR task started. This directory is the separate handoff artifact; shared databases/checkpoints were not changed after the parallel-session instruction. The supplied workspace is not a Git repository, so no commit was made.\n`);
console.log(JSON.stringify({counts,validation:result.validation,observer:active.status,output:'research/hr01-session-20261110/findings.json'},null,2));
