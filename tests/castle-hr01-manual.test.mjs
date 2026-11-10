import fs from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const read = p => JSON.parse(fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8'));

test('Archangel zero-bonus registration is followed by a verified nonzero equipment contribution', () => {
  const zero = read('research/hr01-archangel-test.json');
  const nonzero = read('research/hr01-archangel-hp-test.json');
  assert.ok(Object.values(zero.set.bonus).every(x => x === 0));
  assert.equal(nonzero.equip.key, zero.set.key);
  assert.equal(nonzero.equip.bonus.hpPctPoints, 96);
  assert.deepEqual(nonzero.equip.bonus, nonzero.set.bonus);
  for (const e of [nonzero.equip, nonzero.remove, nonzero.set]) {
    const sign = e === nonzero.remove ? -1 : 1;
    for (const pool of ['equipment', 'total']) for (const [field, value] of Object.entries(nonzero.set.bonus)) {
      assert.equal(e.after[pool][field] - e.before[pool][field], sign * value || 0);
    }
  }
  assert.equal(nonzero.release.unitAfter.key, 0);
  assert.notEqual(nonzero.remove.key, nonzero.set.key);
});

test('temporary non-equipment HP contribution is kept separate from captain equipment restoration', () => {
  const f = read('research/hr01-archangel-hp-test.json');
  assert.deepEqual(f.remove.before.equipment, f.set.after.equipment);
  assert.notDeepEqual(f.remove.before.total, f.set.after.total);
  assert.deepEqual(f.otherPoolChanges.map(e => e.after.total.hpPctPoints - e.before.total.hpPctPoints), [-30, 30]);
  for (const e of f.otherPoolChanges) {
    assert.notEqual(e.key, f.remove.key);
    assert.notEqual(e.key, f.set.key);
    assert.deepEqual(e.before.equipment, e.after.equipment);
  }
  assert.deepEqual(f.equip.after.total, f.settled.total);
  assert.deepEqual(f.equip.after.castle, f.settled.castle);
  const db = read('mechanics-database.json');
  assert.equal(db.findings.find(x => x.id === 'castle.live-archangel-nonzero-eligibility').status, 'confirmed');
  assert.equal(db.findings.find(x => x.id === 'castle.live-archangel-nonzero-eligibility').calculatorSafe, false);
});
