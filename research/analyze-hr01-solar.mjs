import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2));
const active = read('research/hr01-manual-active.json');
const captured = fs.readFileSync(active.dir + '/events.ndjson');
// The observer can be appending: hash and parse only complete NDJSON lines.
const raw = captured.subarray(0, captured.lastIndexOf(10) + 1);
const events = raw.toString().trim().split('\n').map(JSON.parse);
const at = seq => events.find(e => e.seq === seq);
const remove = at(41794), set = at(44907), release = at(41795), push = at(44908);
assert.equal(remove.action, 'RemoveContributor');
assert.equal(set.action, 'SetEquipmentContributor');
assert.equal(set.name, 'Hero_Solar');
assert.equal(release.unit.heroId, '2013');
assert.equal(push.unit.heroId, '2013');
assert.equal(release.unit.key, remove.key);
assert.equal(push.unit.key, set.key);
assert.equal(release.unitAfter.key, 0);
assert.notEqual(remove.key, set.key);
for (const e of [release, push]) {
  assert.equal(e.unit.preview, false);
  assert.equal(e.unit.enableEquipSnapshot, true);
}
const ulp = x => x === 0 ? 2 ** -149 : 2 ** (Math.floor(Math.log2(Math.abs(x))) - 23);
const deltas = {};
for (const pool of ['total', 'equipment']) {
  assert.deepEqual(remove.before[pool], set.after[pool]);
  assert.deepEqual(remove.after[pool], set.before[pool]);
  deltas[pool] = {};
  for (const k of Object.keys(set.bonus)) {
    const removed = remove.before[pool][k] - remove.after[pool][k];
    const added = set.after[pool][k] - set.before[pool][k];
    assert.equal(removed, added, pool + '/' + k + ' symmetric transition');
    if (set.bonus[k] === 0) assert.equal(added, 0);
    // A bounded consistency check, not a derivation of the complete summation order.
    const tolerance = Math.max(ulp(set.before[pool][k]), ulp(set.after[pool][k]));
    assert.ok(Math.abs(added - set.bonus[k]) <= tolerance, pool + '/' + k);
    deltas[pool][k] = { removed, added, rawContribution: set.bonus[k], tolerance };
  }
}
const previews = events.filter(e => e.seq >= 39629 && e.seq <= set.seq && e.kind === 'lifecycle' && e.action === 'PushCastleHpBonus' && e.unit?.heroId === '2013' && e.unit.preview);
assert.ok(previews.length);
for (const e of previews) for (const pool of ['equipment', 'total']) assert.deepEqual(e.before[pool], e.after[pool]);
const changes = events.filter(e => e.seq >= 39629 && e.seq <= set.seq && e.kind === 'contributor' && JSON.stringify(e.before.equipment) !== JSON.stringify(e.after.equipment));
assert.deepEqual(changes.map(e => e.seq), [remove.seq, set.seq]);
const relatedHpUpdates = [at(41793), at(44906)];
for (const e of relatedHpUpdates) assert.equal(e.kind, 'hp-update');
const maxHp = [remove.before.castle.maxHp, remove.after.castle.maxHp, set.after.castle.maxHp];
assert.deepEqual(maxHp, [17080184, 15217222, 17080184]);
const observerErrors = events.filter(e => e.kind === 'observer-error');
assert.equal(observerErrors.length, 0);
const fixture = {
  unit: { id: 2013, name: 'Solar' }, source: active.dir + '/events.ndjson',
  readPrefixSha256: crypto.createHash('sha256').update(raw).digest('hex'), readBytes: raw.length,
  scope: 'User-controlled same Solar/same slot bench and redeploy with no other changes, as reported by user.',
  remove, set, release, push, previews, relatedHpUpdates, deltas, observerErrors,
  checks: { symmetricTransitions: true, totalsRestoredExactly: true, newInstanceContributorKey: true, previewsDoNotAddContribution: true, onlyTwoEquipmentChangesInWindow: true, rawContributionWithinOneAggregateUlp: true },
  limitations: ['Observed equipped Solar only; not universal tower eligibility.', 'Full HP only; damaged-Castle ratio behavior remains untested.', 'Raw bonus and aggregate deltas differ at binary32 precision; exact summation order is not established by this test.', 'Other Solar-named refreshes on key -13836 have no equipment delta and are not this tested contributor.']
};
write('research/hr01-solar-test.json', fixture);
const finding = {
  id: 'castle.live-solar-eligibility', topic: 'castle', status: 'confirmed', gameIds: [2013], gameIdNamespace: 'CharactorConfig.HeroId',
  statement: 'Controlled benching of equipped Solar removed its Castle equipment contribution; redeployment in the same slot restored Total and EquipmentTotal exactly with a new instance key. Panel-preview calls changed neither pool. Raw contribution was 225.8000030517578 HP points, 22 general DR, 29.899999618530273 boss and ranged DR, and 15 melee DR; other fields zero. Confirms this setup only.',
  formula: 'For each observed pool/field: beforeBench-afterBench = afterRedeploy-beforeRedeploy; afterRedeploy = beforeBench. Raw contribution and aggregate differences are not necessarily identical in binary32.',
  condition: 'Observed Solar2013, non-preview, enableEquipSnapshot=true, unchanged gear and slot.',
  evidence: [
    { kind: 'controlled-live-test', file: 'research/hr01-solar-test.json', removeSeq: 41794, addSeq: 44907, releaseSeq: 41795, pushSeq: 44908 },
    { kind: 'native', file: 'research/native-functions.json', class: 'HeroStatSystem', function: 'PushCastleHpBonus', rva: '0x550510' },
    { kind: 'native', file: 'research/native-functions.json', class: 'HeroStatSystem', function: 'ReleaseGlobalBonusContributions', rva: '0x5523b0' }
  ],
  conflicts: ['Treating displayed decimal points or a raw contributor as an exact binary64 aggregate delta would disagree with the recorded binary32 pools.'],
  reproducibleTest: 'With other units and gear unchanged, preview Solar for5s, bench10s, then redeploy same slot10s. Pair HeroId2013 lifecycle objects and contributor keys, verify symmetric deltas and exact restored pools. Keep distinct Solar-named instances separate.',
  calculatorSafe: false
};
const upsert = (list, value) => { const i = list.findIndex(f => f.id === value.id); if (i < 0) list.push(value); else list[i] = value; };
const manual = read('research/hr01-manual-confirmed-findings.json'); upsert(manual, finding); write('research/hr01-manual-confirmed-findings.json', manual);
const db = read('mechanics-database.json'); upsert(db.findings, finding); write('mechanics-database.json', db);
const summary = { total: db.findings.length, statuses: Object.fromEntries(['confirmed', 'inferred', 'unverified', 'contradicted'].map(s => [s, db.findings.filter(f => f.status === s).length])) };
const now = new Date().toISOString(), p = read('RESEARCH_PROGRESS.json');
p.summary = summary; p.checkpointAt = now; p.lastUpdatedAt = now;
p.manualContributorTests.tower = { status: 'confirmed_for_observed_setup', unitId: 2013, evidence: 'research/hr01-solar-test.json' };
p.manualObserver.nextAction = 'Current captain: preview5s, bench10s, redeploy same slot10s; stop if empty slot is disallowed or auto-filled; report name.';
for (const key of ['hr01Result', 'hr01LiveResult']) if (p[key]) {
  p[key].status = 'manual_contributor_matrix_in_progress'; p[key].updatedAt = now;
  p[key].controlledDeploymentPerformed = true;
  p[key].blockingTests = ['Captain and summon contributor eligibility.', 'Isolated rarity1 parent-enhanced and rarity2 enemy cases.', 'Damaged-Castle HP contributor change.'];
}
p.validation.latestManualHr01 = { evidence: 'research/hr01-solar-test.json', checks: fixture.checks, errors: 0 };
write('RESEARCH_PROGRESS.json', p);
const evidence = read('MECHANICS_EVIDENCE.json'); evidence.summary = summary;
upsert(evidence.findings, finding); evidence.manualContributorTests = p.manualContributorTests;
const task = evidence.higherReasoningQueue.find(t => t.id === 'HR01');
if (!task.findingIds.includes(finding.id)) task.findingIds.push(finding.id);
upsert(task.evidence, finding); write('MECHANICS_EVIDENCE.json', evidence);
const marker = 'HR01 manual Solar2013 trial';
if (!fs.readFileSync('RESEARCH_CHECKPOINT.md', 'utf8').includes(marker)) fs.appendFileSync('RESEARCH_CHECKPOINT.md', `\n${marker} — ${now}: confirmed for observed setup. Removal41794/redeployment44907 restore both pools exactly with distinct keys. MaxHP17080184 →15217222 →17080184. Raw contribution225.8 HP points,22 general DR,29.9 boss/ranged DR,15 melee DR (rounded here; exact binary32 values and deltas in research/hr01-solar-test.json). Preview calls did not add contribution. Symmetry, isolation and one-aggregate-ULP consistency assertions passed. Calculator database updated; no universal tower rule or new arithmetic formula inferred. Captain test next; summon, damaged HP and additional attacker categories remain pending. Observer continues; prior UI blocker is overcome for manual hero/tower testing.\n`);
fs.appendFileSync(active.dir + '/operator-notes.ndjson', JSON.stringify({ at: now, phase: 'solar-confirmed-next-captain', removeSeq: remove.seq, addSeq: set.seq, next: p.manualObserver.nextAction }) + '\n');
console.log(JSON.stringify({ unit: fixture.unit, maxHp, checks: fixture.checks, summary, next: p.manualObserver.nextAction }, null, 2));
