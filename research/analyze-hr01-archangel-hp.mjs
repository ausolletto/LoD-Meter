import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2));
const active = read('research/hr01-manual-active.json');
const bytes = fs.readFileSync(active.dir + '/events.ndjson');
const raw = bytes.subarray(0, bytes.lastIndexOf(10) + 1);
const events = raw.toString().trim().split('\n').map(JSON.parse);
const at = seq => events.find(e => e.seq === seq);
const equip = at(115440), remove = at(117558), release = at(117559), set = at(118456), push = at(118457);
assert.equal(equip.name, 'Hero_Archangel');
assert.equal(set.name, 'Hero_Archangel');
assert.equal(remove.action, 'RemoveContributor');
assert.equal(release.unit.heroId, '3005');
assert.equal(push.unit.heroId, '3005');
assert.equal(equip.key, remove.key);
assert.equal(remove.key, release.unit.key);
assert.equal(release.unitAfter.key, 0);
assert.equal(set.key, push.unit.key);
assert.notEqual(remove.key, set.key);
assert.deepEqual(equip.bonus, set.bonus);
assert.equal(set.bonus.hpPctPoints, 96);
for (const e of [equip, remove, set]) {
  const sign = e === remove ? -1 : 1;
  for (const pool of ['equipment', 'total']) for (const [k, value] of Object.entries(set.bonus)) {
    assert.equal(e.after[pool][k] - e.before[pool][k], sign * value || 0, `${e.seq}/${pool}/${k}`);
  }
}
assert.deepEqual(remove.before.equipment, set.after.equipment);
assert.deepEqual(remove.after.equipment, set.before.equipment);
const otherPoolChanges = events.filter(e => e.seq >= equip.seq && e.seq <= 118467 && e.kind === 'contributor' && ![equip.seq, remove.seq, set.seq].includes(e.seq) && JSON.stringify(e.before.total) !== JSON.stringify(e.after.total));
assert.deepEqual(otherPoolChanges.map(e => [e.seq, e.key]), [[117570, -2200452], [118467, -2200452]]);
const settled = at(118467).after;
assert.deepEqual(settled.equipment, equip.after.equipment);
assert.deepEqual(settled.total, equip.after.total);
assert.deepEqual(settled.castle, equip.after.castle);
const relatedHpUpdates = [at(115439), at(117557), at(118455)];
for (const e of relatedHpUpdates) {
  assert.equal(e.kind, 'hp-update'); assert.equal(e.fillToFull, false);
  assert.equal(e.before.castle.hp, e.before.castle.maxHp);
  assert.equal(e.after.castle.hp, e.after.castle.maxHp);
}
const observerErrors = events.filter(e => e.kind === 'observer-error');
assert.equal(observerErrors.length, 0);
const fixture = {
  unit: { id: 3005, name: 'Archangel' }, operatorReport: { item: 'Ever Faith', hpAffixPoints: [50, 46], protocol: 'Equipped unused item, waited, benched and redeployed same captain/same slot; no other changes.' },
  source: active.dir + '/events.ndjson', readBytes: raw.length, readPrefixSha256: crypto.createHash('sha256').update(raw).digest('hex'),
  equip, remove, release, set, push, relatedHpUpdates, otherPoolChanges, settled, observerErrors,
  checks: { hpPointsEqualReportedSum: true, allTwelveFieldsMatchExactPoolDeltas: true, equipmentPoolRestored: true, settledTotalAndHpRestored: true, distinctRedeployKey: true },
  limitations: ['Item name and displayed affix split are user-reported; runtime independently confirms total96 points and the full bonus struct, not an item-row ID.', 'This proves the observed equipped Archangel, not every captain.', 'All immediate HP transitions start at full HP; damaged-Castle ratio behavior is still untested.', 'A separate temporary non-equipment key-2200452 removes/restores30 HP points; do not fold it into the equipment bonus.']
};
write('research/hr01-archangel-hp-test.json', fixture);
const finding = {
  id: 'castle.live-archangel-nonzero-eligibility', topic: 'castle', status: 'confirmed', gameIds: [3005], gameIdNamespace: 'CharactorConfig.HeroId',
  statement: 'After the reported Ever Faith equip, Archangel registers96 HP points,4 general DR points,15 each boss/melee/ranged DR points, and zero in other CastleBonus fields. Each raw field equals the immediate Total and EquipmentTotal delta on equip, negative delta on bench and positive delta on redeploy. New instance key is used. Both equipment and settled total/HP return exactly. This resolves nonzero eligibility for this captain/setup.',
  formula: 'Observed contribution={hpPctPoints:96,dmgReducePctPoints:4,bossDmgReducePctPoints:15,meleeDmgReducePctPoints:15,rangedDmgReducePctPoints:15,otherFields:0}; equip/redeploy delta=contribution; bench delta=-contribution.',
  condition: 'Archangel3005, non-preview with enableEquipSnapshot=true, reported Ever Faith HP50+46 item, otherwise unchanged same-slot test.',
  evidence: [
    { kind: 'controlled-live-test', file: 'research/hr01-archangel-hp-test.json', equipSeq:115440, removeSeq:117558, releaseSeq:117559, addSeq:118456, pushSeq:118457 },
    { kind: 'native', file: 'research/native-functions.json', class: 'HeroStatSystem', function: 'PushCastleHpBonus', rva:'0x550510' },
    { kind: 'native', file: 'research/native-functions.json', class: 'HeroStatSystem', function: 'ReleaseGlobalBonusContributions', rva:'0x5523b0' }
  ],
  conflicts: ['Captain exclusion inferred from the previous zero-valued Archangel bonus is contradicted by this nonzero registration.', 'A separate temporary30 HP-point contributor changes overall maxHP between lifecycle events; immediate equipment deltas and settled totals disambiguate it.'],
  reproducibleTest: 'With other deployed gear unchanged, equip an unused HP50+46 item on Archangel, wait10s, bench10s, redeploy same slot10s. Match instance keys and all12 raw fields against immediate pool changes; account separately for key-2200452.',
  calculatorSafe: false
};
const upsert = (list, item) => { const i = list.findIndex(x => x.id === item.id); if (i < 0) list.push(item); else list[i] = item; };
const manual = read('research/hr01-manual-confirmed-findings.json'); upsert(manual, finding); write('research/hr01-manual-confirmed-findings.json', manual);
const db = read('mechanics-database.json'); upsert(db.findings, finding); write('mechanics-database.json', db);
const summary = { total: db.findings.length, statuses:Object.fromEntries(['confirmed','inferred','unverified','contradicted'].map(s=>[s,db.findings.filter(f=>f.status===s).length])) };
const now = new Date().toISOString(), p = read('RESEARCH_PROGRESS.json');
p.summary=summary; p.checkpointAt=now; p.lastUpdatedAt=now;
p.manualContributorTests.captain={status:'confirmed_for_observed_nonzero_setup',unitId:3005,evidence:'research/hr01-archangel-hp-test.json',previousEvidence:'research/hr01-archangel-test.json'};
p.manualObserver.nextAction='Damaged Castle: keep current gear, obtain visibly below-full HP in an ordinary battle; if roster controls allow, bench/redeploy Archangel while still damaged, waiting5s at each stage. Do not change other units or gear. Report if healing/menu restrictions prevent test.';
p.validation.latestManualHr01={evidence:'research/hr01-archangel-hp-test.json',checks:fixture.checks,errors:0};
for(const k of ['hr01Result','hr01LiveResult']) if(p[k]) {p[k].updatedAt=now;p[k].blockingTests=['Summon contributor eligibility.','Isolated rarity1 parent-enhanced and rarity2 enemy cases.','Damaged-Castle HP contributor change.'];}
write('RESEARCH_PROGRESS.json',p);
const evidence=read('MECHANICS_EVIDENCE.json');evidence.summary=summary;upsert(evidence.findings,finding);evidence.manualContributorTests=p.manualContributorTests;
const task=evidence.higherReasoningQueue.find(t=>t.id==='HR01');if(!task.findingIds.includes(finding.id))task.findingIds.push(finding.id);upsert(task.evidence,finding);write('MECHANICS_EVIDENCE.json',evidence);
const marker='HR01 Archangel nonzero Ever Faith trial';
if(!fs.readFileSync('RESEARCH_CHECKPOINT.md','utf8').includes(marker))fs.appendFileSync('RESEARCH_CHECKPOINT.md',`\n${marker} — ${now}: CONFIRMED for observed captain/setup. Raw96 HP points (user-reported50+46),4 general DR and15 boss/melee/ranged DR; other fields zero. Equip115440, remove117558 and redeploy118456 match all12 immediate pool deltas exactly. Key-981206 clears; newkey-1174050 registers. Equipment pool restores exactly; overall HP settles back to17872232 after separate temporary30-point key-2200452 returns. All HP mutations start full, so damaged ratio remains pending. Previous zero-bonus test does not imply exclusion. Fixture research/hr01-archangel-hp-test.json, analyzer assertions passed. Calculator evidence database updated; no class-wide formula inferred. Next: damaged-Castle contributor change using current Archangel equipment; summon and additional attacker categories remain open. HR01 only.\n`);
fs.appendFileSync(active.dir+'/operator-notes.ndjson',JSON.stringify({at:now,phase:'archangel-nonzero-confirmed-next-damaged-castle',next:p.manualObserver.nextAction})+'\n');
console.log(JSON.stringify({bonus:set.bonus,checks:fixture.checks,settledMaxHp:settled.castle.maxHp,summary},null,2));
