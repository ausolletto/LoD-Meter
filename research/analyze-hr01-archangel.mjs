import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2));
const active = read('research/hr01-manual-active.json');
const buffer = fs.readFileSync(active.dir + '/events.ndjson');
const raw = buffer.subarray(0, buffer.lastIndexOf(10) + 1);
const events = raw.toString().trim().split('\n').map(JSON.parse);
const at = seq => events.find(e => e.seq === seq);
const beforeSet = at(87819), release = at(88847), set = at(89947), push = at(89948);
assert.equal(beforeSet.name, 'Hero_Archangel');
assert.equal(set.name, 'Hero_Archangel');
assert.equal(set.action, 'SetEquipmentContributor');
assert.equal(release.action, 'ReleaseGlobalBonusContributions');
assert.equal(push.action, 'PushCastleHpBonus');
assert.equal(release.unit.heroId, '3005');
assert.equal(push.unit.heroId, '3005');
assert.equal(beforeSet.key, release.unit.key);
assert.equal(release.unitAfter.key, 0);
assert.equal(push.unit.key, set.key);
assert.notEqual(set.key, beforeSet.key);
for (const e of [release, push]) {
  assert.equal(e.unit.preview, false);
  assert.equal(e.unit.enableEquipSnapshot, true);
}
for (const e of [beforeSet, set]) {
  assert.equal(Object.keys(e.bonus).length, 12);
  for (const value of Object.values(e.bonus)) assert.equal(value, 0);
}
for (const e of [beforeSet, release, set, push]) {
  for (const pool of ['total', 'equipment', 'castle']) assert.deepEqual(e.before[pool], e.after[pool]);
}
const window = events.filter(e => e.seq >= beforeSet.seq && e.seq <= 89960);
const previews = window.filter(e => e.kind === 'lifecycle' && e.unit?.heroId === '3005' && e.unit.preview);
assert.ok(previews.length);
for (const e of previews) for (const pool of ['total', 'equipment']) assert.deepEqual(e.before[pool], e.after[pool]);
const equipmentChanges = window.filter(e => e.kind === 'contributor' && JSON.stringify(e.before.equipment) !== JSON.stringify(e.after.equipment));
assert.equal(equipmentChanges.length, 0);
const otherPoolChanges = window.filter(e => e.kind === 'contributor' && JSON.stringify(e.before.total) !== JSON.stringify(e.after.total));
assert.deepEqual(otherPoolChanges.map(e => [e.seq, e.key]), [[88858, -2200452], [89958, -2200452]]);
const observerErrors = events.filter(e => e.kind === 'observer-error');
assert.equal(observerErrors.length, 0);
const fixture = {
  unit: { id: 3005, name: 'Archangel' }, source: active.dir + '/events.ndjson',
  readBytes: raw.length, readPrefixSha256: crypto.createHash('sha256').update(raw).digest('hex'),
  operatorReport: 'Same captain benched and redeployed in same slot; nothing else changed.',
  beforeSet, release, set, push, previews, otherPoolChanges, observerErrors,
  checks: { zeroInAllTwelveFields: true, oldKeyCleared: true, newInstanceKeyRegistered: true, noImmediatePoolDelta: true, previewNoPoolDelta: true, noEquipmentChangesInWindow: true },
  limitations: [
    'Nonzero captain equipment contribution remains unverified. Zero registration does not establish exclusion or absence of equipped items.',
    'No-op RemoveContributor events are suppressed by this observer. Key clearing and Release are observed; a manager remove event is not retained.',
    'Separate non-equipment key -2200452 removed and restored 30 HP points during the window. This is not the Archangel equipment key; causal attribution to captain is unverified.',
    'Summon eligibility and damaged-Castle ratio tests remain pending.'
  ]
};
write('research/hr01-archangel-test.json', fixture);
const finding = {
  id: 'castle.live-archangel-registration', topic: 'castle', status: 'confirmed',
  gameIds: [3005], gameIdNamespace: 'CharactorConfig.HeroId',
  statement: 'Observed deployed Archangel calls PushCastleHpBonus and SetEquipmentContributor with a zero-valued 12-field bonus. Bench ReleaseGlobalBonusContributions clears old key -13994; redeployment registers key -981206. Neither operation immediately changes either Castle pool. This confirms this captain registration lifecycle, not a nonzero equipment effect or captain exclusion.',
  formula: 'Observed bonus[field]=0 for all 12 CastleBonus fields; Release clears old contributor key; redeploy SetEquipmentContributor uses a new instance key.',
  condition: 'Observed Archangel3005, _isPanelPreview=false, enableEquipSnapshot=true, same slot and unchanged equipment as reported by user.',
  evidence: [
    { kind: 'controlled-live-test', file: 'research/hr01-archangel-test.json', preSetSeq: 87819, releaseSeq: 88847, addSeq: 89947, pushSeq: 89948 },
    { kind: 'native', file: 'research/native-functions.json', class: 'HeroStatSystem', function: 'PushCastleHpBonus', rva: '0x550510' },
    { kind: 'native', file: 'research/native-functions.json', class: 'HeroStatSystem', function: 'ReleaseGlobalBonusContributions', rva: '0x5523b0' }
  ],
  conflicts: ['A zero pool delta cannot establish that captains are excluded: this Archangel explicitly calls SetEquipmentContributor.', 'The separate 30-point HP fluctuation belongs to non-equipment key -2200452, not the observed Archangel equipment key.'],
  reproducibleTest: 'Equip Archangel with one unused item carrying a nonzero HP% affix, leaving other deployed units unchanged. Wait10s, bench10s, redeploy same slot10s. Check raw bonus, instance key and EquipmentTotal; distinguish other temporary contributors. If affix still produces zero, inspect resolver inputs before claiming exclusion.',
  calculatorSafe: false
};
const upsert = (list, item) => { const i = list.findIndex(x => x.id === item.id); if (i < 0) list.push(item); else list[i] = item; };
const manual = read('research/hr01-manual-confirmed-findings.json'); upsert(manual, finding); write('research/hr01-manual-confirmed-findings.json', manual);
const db = read('mechanics-database.json'); upsert(db.findings, finding); write('mechanics-database.json', db);
const summary = { total: db.findings.length, statuses: Object.fromEntries(['confirmed', 'inferred', 'unverified', 'contradicted'].map(s => [s, db.findings.filter(f => f.status === s).length])) };
const now = new Date().toISOString();
const p = read('RESEARCH_PROGRESS.json'); p.summary = summary; p.checkpointAt = now; p.lastUpdatedAt = now;
p.manualContributorTests.captain = { status: 'registration_confirmed_nonzero_effect_unverified', unitId: 3005, evidence: 'research/hr01-archangel-test.json' };
p.manualObserver.nextAction = 'Archangel nonzero contribution: equip one unused HP% item, wait10s, bench10s, redeploy same slot10s; leave other units unchanged; report item and HP affix. If not possible, report available option.';
p.validation.latestManualHr01 = { evidence: 'research/hr01-archangel-test.json', checks: fixture.checks, errors: 0 };
for (const k of ['hr01Result', 'hr01LiveResult']) if (p[k]) {
  p[k].updatedAt = now;
  p[k].blockingTests = ['Nonzero captain equipment contribution and summon contributor eligibility.', 'Isolated rarity1 parent-enhanced and rarity2 enemy cases.', 'Damaged-Castle HP contributor change.'];
}
write('RESEARCH_PROGRESS.json', p);
const evidence = read('MECHANICS_EVIDENCE.json'); evidence.summary = summary; upsert(evidence.findings, finding);
evidence.manualContributorTests = p.manualContributorTests;
const task = evidence.higherReasoningQueue.find(t => t.id === 'HR01');
if (!task.findingIds.includes(finding.id)) task.findingIds.push(finding.id);
upsert(task.evidence, finding); write('MECHANICS_EVIDENCE.json', evidence);
const marker = 'HR01 manual Archangel3005 trial';
if (!fs.readFileSync('RESEARCH_CHECKPOINT.md', 'utf8').includes(marker)) fs.appendFileSync('RESEARCH_CHECKPOINT.md', `\n${marker} — ${now}: captain registration lifecycle confirmed, nonzero contribution still unverified. Both captured SetEquipmentContributor calls carry all-zero12-field bonus. Bench release88847 clears key-13994; redeploy89947/89948 registers key-981206 with enableEquipSnapshot=true. Neither has immediate pool/HP delta. Preview also no delta. Separate non-equipment key-2200452 temporarily changes HP points by30; do not attribute that to captain equipment. No-op removals are suppressed by observer, so release/key clearing is the retained removal evidence. All fixture assertions passed; calculator evidence updated without inferring captain exclusion. Next: one unused HP% item on Archangel, then repeat bench/redeploy. Source: research/hr01-archangel-test.json. Stay on HR01.\n`);
fs.appendFileSync(active.dir + '/operator-notes.ndjson', JSON.stringify({ at: now, phase: 'archangel-zero-registration-next-nonzero-item', releaseSeq: 88847, addSeq: 89947, next: p.manualObserver.nextAction }) + '\n');
console.log(JSON.stringify({ checks: fixture.checks, summary, next: p.manualObserver.nextAction }, null, 2));
