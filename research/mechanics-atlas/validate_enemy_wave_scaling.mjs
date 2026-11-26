// Read-only, build-pinned checks for ENEMY_WAVE_SCALING.md. Node 22+.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
assert.ok(args.length === 0 || (args.length === 2 && args[0] === '--baseline-manifest'), 'Usage: node validate_enemy_wave_scaling.mjs [--baseline-manifest archived-CURRENT_BUILD.json]');
const baselinePath = args.length ? path.resolve(args[1]) : path.join(root, 'research/CURRENT_BUILD.json');
const build = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const evidence = JSON.parse(fs.readFileSync(path.join(root, 'research/mechanics-atlas/ENEMY_WAVE_EVIDENCE.json'), 'utf8'));
const dbPath = path.join(root, 'research', build.database_relative_to_research);
const sha256 = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
assert.equal(build.steam_build_id, '26540892');
assert.equal(sha256(dbPath), build.database_sha256);
assert.equal(evidence.database_sha256, build.database_sha256);
assert.equal(evidence.assembly_sha256, build.critical_hashes['GameAssembly.dll']);
assert.equal(evidence.metadata_sha256, build.critical_hashes['Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat']);
assert.equal(evidence.native_sites.length, 29);

const db = new DatabaseSync(dbPath, { readOnly: true });
const rows = table => db.prepare('SELECT raw_json FROM config_rows WHERE table_name=?').all(table).map(x => JSON.parse(x.raw_json));
const formula = Object.fromEntries(rows('FomulaConfig').map(x => [x.Id, x]));
const monsters = Object.fromEntries(rows('MonsterConfig').map(x => [x.Id, x]));
const levels = rows('MainLevelConfig');
const otherverse = rows('OtherverseDungeonConfig');

assert.deepEqual([formula.MonsterHP.Param_A, formula.MonsterHP.Param_B, formula.MonsterHP.Param_C, formula.MonsterHP.Param_D], [30, 55, -100, 127]);
assert.equal(formula.MonsterHP.Formula, 'A/100*(B/100*x+C/100)^(D/100)*Monster.IncreaseHp+Monster.baseHp*2^(floor(x/80000))');
assert.deepEqual([formula.GoldDrop.Param_A, formula.GoldDrop.Param_D, formula.ExpDrop.Param_A, formula.ExpDrop.Param_D], [26, 0, 25, 0]);
assert.equal(formula.GoldDrop.Formula, 'A/100*(x-1)*Monster.IncreaseGold + D');
assert.equal(formula.ExpDrop.Formula, 'A/100*(x-1)*Monster.IncreaseExp + D');

// Float32 return/rounding positions are established by native GetMonsterHp,
// GetGoldDrop and GetExpDrop. This model tests their successful config paths.
function hp(x, m) {
  if (x <= 1) return Math.max(1, Math.fround(m.baseHp));
  const f = formula.MonsterHP;
  const raw = f.Param_A / 100 * Math.pow(f.Param_B / 100 * x + f.Param_C / 100, f.Param_D / 100) * m.IncreaseHp
    + m.baseHp * Math.pow(2, Math.floor(x / 80000));
  return Math.max(1, Math.fround(raw));
}
function drop(x, m, kind) {
  const f = formula[kind];
  const base = kind === 'GoldDrop' ? m.BaseGold : m.BaseExp;
  const growth = kind === 'GoldDrop' ? m.IncreaseGold : m.IncreaseExp;
  return Math.max(0, Math.floor(Math.fround(base + f.Param_A / 100 * (Math.max(1, x) - 1) * growth + f.Param_D)));
}
const expect = [
  [1000000, 87836432, 263796016, 780074, 750074, 1040098, 1000099],
  [2000000, 547273472, 3990630656, 1560074, 1500074, 2080099, 2000099],
  [3000000, 1374743822336, 13744958603264, 2340074, 2250074, 3120099, 3000099],
  [4000000, 11258999068426240, 112589990684262400, 3120074, 3000074, 4160099, 4000099],
];
for (const [x, militiaHP, chariotHP, militiaG, militiaE, chariotG, chariotE] of expect) {
  assert.equal(hp(x, monsters[99001]), militiaHP);
  assert.equal(hp(x, monsters[99004]), chariotHP);
  assert.equal(drop(x, monsters[99001], 'GoldDrop'), militiaG);
  assert.equal(drop(x, monsters[99001], 'ExpDrop'), militiaE);
  assert.equal(drop(x, monsters[99004], 'GoldDrop'), chariotG);
  assert.equal(drop(x, monsters[99004], 'ExpDrop'), chariotE);
}
assert.equal(hp(1, monsters[99001]), 10);
assert.equal(drop(2, monsters[99001], 'GoldDrop'), 75);
assert.equal(drop(2, monsters[99004], 'GoldDrop'), 101);
assert.equal(drop(2, monsters[99009], 'GoldDrop'), 1010);
assert.equal(Math.round(75 + 0.26 * 3), 76); // Explicit counterexample to candidate round().
assert.ok(hp(80000, monsters[99001]) > hp(79999, monsters[99001]));
assert.equal(levels.length, 985);
assert.equal(levels.filter(x => x.isLoop === 0).length, 400);
assert.equal(levels.filter(x => x.isLoop === 1).length, 585);
assert.ok(levels.filter(x => x.isLoop === 1).every(x => x.hpRate === 100 && x.atkRate === 100));
assert.equal(otherverse.length, 15);
assert.deepEqual([monsters[99001].baseHp, monsters[99001].IncreaseHp, monsters[99001].BaseGold, monsters[99001].IncreaseGold], [10, 15, 75, 3]);
assert.deepEqual([monsters[99004].baseHp, monsters[99004].IncreaseHp, monsters[99004].BaseGold, monsters[99004].IncreaseGold], [100, 45, 100, 4]);
const classes = monsters => Object.entries(monsters).reduce((a, [, m]) => (a[`${m.MonsterRare}/${m.isBoss}`] = (a[`${m.MonsterRare}/${m.isBoss}`] ?? 0) + 1, a), {});
assert.deepEqual(classes(monsters), { '1/0': 34, '1/1': 46, '3/1': 21 });

// Reported screenshot values are rounded claims. Check their stated precision,
// not an invented exact screenshot HP or a live spawned-enemy observation.
const screenshot = [
  [1000000, 88e6, 264e6, 1e6, 1e6],
  [2000000, 547e6, 4e9, 1e6, 1e8],
  [3000000, 1.4e12, 13.7e12, 1e11, 1e11],
  [4000000, 11.3e15, 113e15, 1e14, 1e15],
];
for (const [x, militiaClaim, chariotClaim, militiaUnit, chariotUnit] of screenshot) {
  // The last displayed digit may have rounded; use half a display unit.
  assert.ok(Math.abs(hp(x, monsters[99001]) - militiaClaim) <= militiaUnit / 2, `militia claim at ${x}`);
  assert.ok(Math.abs(hp(x, monsters[99004]) - chariotClaim) <= chariotUnit / 2, `chariot claim at ${x}`);
}

for (const [option, expected] of [['--assembly', build.critical_hashes['GameAssembly.dll']], ['--metadata', build.critical_hashes['Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat']]]) {
  const i = process.argv.indexOf(option);
  if (i !== -1) {
    assert.ok(process.argv[i + 1], `${option} needs a file`);
    assert.equal(sha256(process.argv[i + 1]), expected, `${option} build mismatch`);
  }
}
const assemblyArg = process.argv.indexOf('--assembly');
if (assemblyArg !== -1) {
  const dll = fs.readFileSync(process.argv[assemblyArg + 1]);
  const pe = dll.readUInt32LE(0x3c);
  const sectionTable = pe + 24 + dll.readUInt16LE(pe + 20);
  const sections = Array.from({ length: dll.readUInt16LE(pe + 6) }, (_, i) => {
    const p = sectionTable + i * 40;
    return { rva: dll.readUInt32LE(p + 12), size: dll.readUInt32LE(p + 16), raw: dll.readUInt32LE(p + 20) };
  });
  for (const site of evidence.native_sites) {
    const rva = Number.parseInt(site.rva, 16);
    const section = sections.find(s => rva >= s.rva && rva < s.rva + s.size);
    assert.ok(section, `unmapped ${site.rva}`);
    const actual = dll.subarray(section.raw + rva - section.rva, section.raw + rva - section.rva + site.bytes.length / 2).toString('hex');
    assert.equal(actual, site.bytes, `${site.method} ${site.rva} byte mismatch`);
  }
}
db.close();
console.log(`Enemy/wave scaling: database hash, formula rows, 101 enemy classifications, 985 level rows, 15 Otherverse rows, 8 rounded HP claims and 32 high-wave predictions passed; ${assemblyArg === -1 ? 'native bytes require --assembly' : '29 native byte sites matched'}.`);
