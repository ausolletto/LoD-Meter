# Publication checkpoint — 2026-11-10

See [RESEARCH_PUBLICATION.md](RESEARCH_PUBLICATION.md) for the current session index and exclusions. The preserved aggregate checkpoint below predates later session findings. Latest HR01: [session checkpoint](research/hr01-session-20261110/checkpoint.json), [report](research/hr01-session-20261110/REPORT.md), [Flame Gem result](research/hr01-session-20261110/flame-success-result.json). Other sessions remain separate and retain their own evidence labels.

---

# Legend of Defenders research checkpoint

Routine update 2026-11-10T00:58:01.866Z: all ten presets are now located in heroSelect.teams in both the current read-only save and project snapshot; all300 equipment references resolve. Fifteen requested labels have ID mappings via archived localization/current extracted keys. Thirty-eight test protocols are prepared, none executed. See ROUTINE_RESEARCH.md, TEST_MATRICES.md and their research JSON artifacts. Earlier not-located statements below are historical and superseded. HR01 native analysis/live experiments remain reserved for the higher-reasoning model. Previous checkpoint files are preserved at research/checkpoint-history/2026-11-10T00-58-01-866Z.


Saved 2026-11-10T00:43:49.737Z. Resume directory: `C:\Users\<USER>\Documents\ChatGPT\Legend of Defenders`.

Existing research is preserved. This checkpoint reuses extraction and validates its own files; no environment rebuild, extraction rerun, game attachment, model switch or expensive investigation occurred.

## Resume order

1. RESEARCH_PROGRESS.json: state, blockers and dependencies.
2. MECHANICS_EVIDENCE.json: all54 findings verbatim, numerical IDs, formulas, native ranges, conflicts, tests, hashes and task evidence packages.
3. HIGH_REASONING_TASKS.md: ten highest-value unresolved questions.
4. MECHANICS_VERIFICATION.md and SIMULATOR.md: integration and live-test boundaries.

## Current verified boundaries

37 confirmed narrow claims,6 inferred,11 unverified;98 equipment-linked groups retain unknown fields. Description/localization text is not mechanic proof.

Castle registered contributors add fieldwise. HP applies flat before percent; MP applies percent to base then flat. PointsToMitigationRate at0x4e4830 implements max(0,P)/(100+max(0,P)). General mitigation multiplies one special pool: Elite/Boss, otherwise Ranged or Melee. Reinvestigate classification/registration and rounding, not the already verified helper.

Derived conditional EHP = maxHP / ((1-rate(general))*(1-rate(selectedSpecial))). This is algebra from the helper, not an observed complete survival model; excludes healing, shields, bypass and other paths.

All1315 supported Fire/Lightning/Poison scalar snapshots match held-out finalDamage. All have positive penetration and zero independent damage. Zero-penetration/nonzero-independent live coverage, Physical/Ice paths and full equipped-stat derivation remain incomplete.

The854-event recovery sample includes250 zeros,419664.0390625 MP and0 HP recovered. All83 HP calls were zero at full HP; positive live HP recovery remains untested. Shared volley latch state is native-confirmed. Full carrier/copy eligibility remains inferred.

Rapid Fire20000428 runs the fired dispatcher with its own self-recursion guard. This does not establish all equipment retriggers.

PreparedHit-to-HP preliminary comparison matches9958/12103 pairs;2145 fail. It uses already calculated native damage and is not independent DPS prediction. Never fit measured correction ratios to conceal this gap.

Saved validation:39/39 tests passed;549 methods and59887 decoded instructions with zero stored byte mismatches;54 extracted tables;996 loaded rows match sampled fields; seven stateless native helpers/31 numeric cases. These checks were not rerun merely for this checkpoint.

## Implementation and telemetry

- capture.mjs composes defense-agent.js, attribution-hooks.js, recovery-hooks.js and live-agent.js with build guards. Existing viewer was not restarted.
- live-agent.js measures actual enemy HP loss, subtracts nested same-target damage, guards pooled lifetimes and decodes only the crit Boolean low byte. Delayed proc origin may remain unknown; checks are not activations.
- recovery-hooks.js hooks terminal Heal0x4dbea0 and RestoreMP0x4dd5d0, validates source ABI, subtracts nested deltas and retains zero/unit/system sources.
- meter.mjs via engine.mjs/engine-live.mjs preserves unknown buckets, actual zero, source/owner breakdowns and observed defense/control. defense-agent.js observations do not verify every attacker classification.
- simulator.mjs consumes optional build-bound scalarProfile through mechanics.mjs/combat-mechanics.mjs. Explicit effective inputs, applicable and critical-only modifiers are required. Legacy combined multipliers remain labeled assumptions. Full cadence, resource, status, summon and orange schedules are incomplete.
- HTTP/journal replay of the bounded1223-event live fixture preserved totals exactly; isolated production smoke attached without errors but its21 events were idle-state events.
- data/scenario.json has no supplied units; ten actual preset definitions were not located. data/current-dr.json is a pool snapshot, not a complete preset test.

## Sources already inspected / available

MECHANICS_EVIDENCE.json inspectedFiles lists source/research/fixture hashes. research/checkpoint-native-index.json indexes all bounded methods/signatures/ranges and direct-call references; decoded presence does not mean every branch verified. research/checkpoint-id-catalog.json indexes existing original names/descriptions/keys and project English aliases separately.

Existing extraction manifests: research/config-manifest.json, table-manifest.json, data-config-manifest.json and config-tables.json. Main combat tables were in data.unity3d alongside inspected StreamingAssets/Addressables. Use composite(table,row ID).

research/native-functions.json is bounded decoded evidence; native-disassembly.txt is a rendering; native-byte-validation.json records disk comparison; native-catalog.json/resolved-callees.json contain metadata and field/signature discovery. Older Desktop binaries have different hashes: never transfer offsets without build checks.

research/archive-audit.json records prior research/wiki/binary provenance and ten differing rows. Skill100601 runtimeCD45000 conflicts with wiki30000; group20000512 parameter20000 conflicts with200000. Execution helper reads missing20000409 while visible execution is20000422; association remains unresolved.

Existing projectile-catalog/disassembly/visual/frame sample files are inventoried for follow-up, not promoted to confirmed cadence rules. LIVE_VALIDATION.json and older VALIDATION reports contain stale recovery-not-implemented statements; later code/tests supersede them. Preserve historical snapshots.

## Reproducible commands

Offline: `npm test`; `node desktop-check.mjs`. Existing results are sufficient for handoff. `node research/build-mechanics.mjs` regenerates the DB and verified data, so do not run just to read it. Fixture builders: build-scalar-fixtures.mjs, analyze-restoration-events.mjs, validate-restoration-delivery.mjs under research; raw local captures are needed.

Live only when a new experiment needs it: `node research/combat-probe.mjs 10`; `node research/production-check.mjs`; `node research/validate-native-bytes.mjs`. Verify hashes first. Research-only stack hooks remain outside production. Do not repeat inspect-native, read-loaded-config, extraction or dependency installation without a specific new gap/build.

## Routine work versus higher reasoning

- Completed: Indexed existing configuration rows and original descriptions/localization keys; no extraction repeated.
- Completed: Indexed already decoded native methods, direct-call references and unresolved targets.
- Completed: Separated project English aliases from independently verified localization.
- Completed: Preserved existing raw captures, failed comparisons, fixtures and source.
- Sol-Light next: Map remaining English orange/boss labels to localization keys and numeric groups; never guess.
- Sol-Light next: Locate actual ten-preset definitions; data/scenario.json currently has an empty units object.
- Sol-Light next: Resolve existing call-target metadata references before requesting more extraction.
- Sol-Light next: Prepare isolated HR01/HR04 event matrices and fixtures without launching expensive investigations.

No model upgrade was launched. User selects when to assign HIGH_REASONING_TASKS.md. HR01 remains highest priority, then HR02/HR03. Remaining tasks cover restoration, orange/support interactions, elemental effects, cadence, summons, Rift and telemetry. Dependencies and minimal evidence/code packages are in MECHANICS_EVIDENCE.json.

## Complete finding register

### castle.contributor-sum — CONFIRMED
Registered CastleBonus contributors are summed field by field. EquipmentTotal is the subset marked equipment. Registration/removal, rather than ownership in the save, determines participation.

Numeric IDs (mixed; see evidence tables): 777, 778, 790, 791, 800, 803, 804, 816, 817, 831, 832, 844, 845, 857, 858, 867, 870, 871, 883, 884, 898, 899, 911, 912, 924, 925, 934, 937, 938, 950, 951, 965, 966, 978, 979, 991, 992, 1001, 1004, 1005, 1017, 1018, 1032, 1033, 1306, 1307, 1319, 1320, 1329, 1332, 1333, 1345, 1346, 1360, 1361, 1044, 1045, 1051, 1053, 1054, 1060, 1061, 1067, 1069, 1070, 1078, 1079, 1085, 1087, 1088, 1091, 1098, 1099, 1105, 1107, 1108, 1117, 1131, 1132, 1138, 1140, 1141, 1150, 1164, 1165, 1171, 1173, 1174, 1183, 1197, 1198, 1204, 1206, 1207, 1216, 1230, 1231, 1237, 1239, 1240, 1249, 1505, 1506, 1512, 1514, 1515, 1524, 1538, 1539, 1545, 1547, 1548, 1557, 1571, 1572, 1578, 1580, 1581, 1590, 1604, 1605, 1611, 1613, 1614, 1623, 1637, 1638, 1644, 1646, 1647, 1656, 10010.
Formula: `total[field] = sum(registeredContributors[field])`.
Sources: CastleStatBonusManager.RecalcTotalAndView @0x52b3e0 [0x52b3e0..0x52b9f2]; CastleStatBonusManager.SetEquipmentContributor @0x52d7d0 [0x52d7d0..0x52d80e]; CastleBonus.op_Addition @0x52a250 [0x52a250..0x52a327].
Conflicts: This proves the aggregation layer, not that every saved or summoned unit registers.
Resolving test: Deploy two units with distinct known flat/percent contributions; compare manager contributors, Total, EquipmentTotal; bench each in turn.

### castle.hp — CONFIRMED
Castle HP applies the shared flat pool before the shared HP percent pool.

Numeric IDs (mixed; see evidence tables): 777, 790, 800, 803, 816, 831, 844, 857, 867, 870, 883, 898, 911, 924, 934, 937, 950, 965, 978, 991, 1001, 1004, 1017, 1032, 1306, 1319, 1329, 1332, 1345, 1360, 1044, 1060, 1078, 1091, 1098, 1117, 1131, 1150, 1164, 1183, 1197, 1216, 1230, 1249, 1505, 1524, 1538, 1557, 1571, 1590, 1604, 1623, 1637, 1656, 10010.
Formula: `maxHP = max(1, (max(1, baseMaxHP) + total.hpFlat) * (1 + total.hpPctPoints/100))`.
Sources: CastleBase.ApplyCastleHpBonusNow @0x4db660 [0x4db6bf..0x4db767].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Base HP 1000, flat 100, HP 50 points predicts 1650. Swap carrier and bench carrier while observing contributions.

### castle.mana — CONFIRMED
Castle maximum MP uses a different order from HP: percentage applies to base MP, then flat MP is added. No numeric gear MP attribute ID was found; this is a global manager field rule.

Numeric IDs (global; no intrinsic numeric game ID): global / no intrinsic numeric ID.
Formula: `maxMP = max(1, baseMaxMP * (1 + total.mpPctPoints/100) + total.mpFlat)`.
Sources: CastleBase.ApplyCastleMpBonusNow @0x4db800 [0x4db8b8..0x4db8de].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Base MP 1000, flat 100, MP 50 points predicts 1600, not 1650.

### castle.deployed-eligibility — INFERRED
HeroStatSystem.PushTeamBonuses and ReleaseGlobalBonusContributions connect unit equipment to shared manager contributors; exact eligibility for captains, tower slots, inactive objects and summons still needs controlled observation.

Numeric IDs (mixed; see evidence tables): 777, 778, 790, 791, 800, 803, 804, 816, 817, 831, 832, 844, 845, 857, 858, 867, 870, 871, 883, 884, 898, 899, 911, 912, 924, 925, 934, 937, 938, 950, 951, 965, 966, 978, 979, 991, 992, 1001, 1004, 1005, 1017, 1018, 1032, 1033, 1306, 1307, 1319, 1320, 1329, 1332, 1333, 1345, 1346, 1360, 1361, 1044, 1045, 1051, 1053, 1054, 1060, 1061, 1067, 1069, 1070, 1078, 1079, 1085, 1087, 1088, 1091, 1098, 1099, 1105, 1107, 1108, 1117, 1131, 1132, 1138, 1140, 1141, 1150, 1164, 1165, 1171, 1173, 1174, 1183, 1197, 1198, 1204, 1206, 1207, 1216, 1230, 1231, 1237, 1239, 1240, 1249, 1505, 1506, 1512, 1514, 1515, 1524, 1538, 1539, 1545, 1547, 1548, 1557, 1571, 1572, 1578, 1580, 1581, 1590, 1604, 1605, 1611, 1613, 1614, 1623, 1637, 1638, 1644, 1646, 1647, 1656, 10010.
Formula: unestablished or event condition; see statement/evidence.
Sources: HeroStatSystem.PushTeamBonuses @0x550860 [0x550860..0x550aea]; HeroStatSystem.ReleaseGlobalBonusContributions @0x5523b0 [0x5523b0..0x5524c1].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Record contributor keys before/after each hero, tower, captain, summon spawn/despawn and equipment swap. Require exact deltas rather than panel text.

### mitigation.points — CONFIRMED
Nonnegative points convert to a reduction rate with diminishing returns and no finite 100% cap in this helper.

Numeric IDs (mixed; see evidence tables): 778, 791, 804, 817, 832, 845, 858, 871, 884, 899, 912, 925, 938, 951, 966, 979, 992, 1005, 1018, 1033, 1307, 1320, 1333, 1346, 1361, 1045, 1051, 1053, 1054, 1061, 1067, 1069, 1070, 1079, 1085, 1087, 1088, 1099, 1105, 1107, 1108, 1132, 1138, 1140, 1141, 1165, 1171, 1173, 1174, 1198, 1204, 1206, 1207, 1231, 1237, 1239, 1240, 1506, 1512, 1514, 1515, 1539, 1545, 1547, 1548, 1572, 1578, 1580, 1581, 1605, 1611, 1613, 1614, 1638, 1644, 1646, 1647.
Formula: `rate = max(0,p)/(100+max(0,p))`.
Sources: CastleIncomingDamageMitigation.PointsToMitigationRate @0x4e4830 [0x4e4830..0x4e4856]; research/native-math-samples.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Run node --test tests/mechanics.test.mjs; native samples include 50→1/3,100→1/2,200→2/3,1000→10/11.

### mitigation.categories — CONFIRMED
Elite/Boss takes precedence over attack range. Only one special pool is used, multiplied with general mitigation.

Numeric IDs (mixed; see evidence tables): 778, 791, 804, 817, 832, 845, 858, 871, 884, 899, 912, 925, 938, 951, 966, 979, 992, 1005, 1018, 1033, 1307, 1320, 1333, 1346, 1361, 1045, 1051, 1053, 1054, 1061, 1067, 1069, 1070, 1079, 1085, 1087, 1088, 1099, 1105, 1107, 1108, 1132, 1138, 1140, 1141, 1165, 1171, 1173, 1174, 1198, 1204, 1206, 1207, 1231, 1237, 1239, 1240, 1506, 1512, 1514, 1515, 1539, 1545, 1547, 1548, 1572, 1578, 1580, 1581, 1605, 1611, 1613, 1614, 1638, 1644, 1646, 1647.
Formula: `s = isEliteOrBoss ? max(0,elite) : isRanged ? max(0,ranged) : max(0,melee); final=max(0,max(0,raw*(1-rate(general)))*(1-rate(s)))`.
Sources: CastleIncomingDamageMitigation.ResolveSpecialReducePctPoints @0x4e4860 [0x4e4860..0x4e488e]; CastleIncomingDamageMitigation.ApplyFromStatBonus @0x4e44e0 [0x4e44e0..0x4e45e3].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Use a ranged boss with general=100,elite=100,ranged=900: helper predicts 25% raw damage, not 5% or 2.5%. Verify attacker classification separately.

### mitigation.attacker-classification — UNVERIFIED
Exact elite/boss and ranged classification for every attack path remains unverified. Do not infer ranged from projectile visuals or stack Elite+Ranged.

Numeric IDs (mixed; see evidence tables): 9003, 9012, 9013, 9014, 9015, 9016, 9017, 9018, 9019, 9020, 9021, 9022, 9023, 9024, 9025, 9026, 10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10009, 10010, 10011, 10012, 10013, 10014, 10015, 10016, 10017, 10018, 10019, 10020, 10021, 10022, 10023, 10024, 10025, 10026, 10027, 10028, 10029, 10030, 10031, 10032, 10033, 10034, 10035, 10036, 10037, 10038, 10039, 10040, 10041, 10042, 10043, 10044, 10045, 99009, 99010, 98009, 98010, 97009, 97010.
Formula: unestablished or event condition; see statement/evidence.
Sources: CastleIncomingDamageMitigation.ApplyIfCastleTarget @0x4e45f0 [0x4e45f0..0x4e482e]; SimpleEnemy.ApplyCastleDamageMitigationIfNeeded @0x56cb60 [0x56cb60..0x56cc0a].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Log attacker MonsterType/isBoss, damageKind and chosen special pool for melee elite, ranged elite, melee boss, ranged boss and environmental damage.

### restore.crit-formula-latch — CONFIRMED
Critical heal scans equipment slots 1..3 and each item main/sub rolls. Amount is flat plus a fraction of Castle max HP. A shared attack-context latch is set before scanning, preventing repeated healing within that context.

Numeric IDs (mixed; see evidence tables): 1050, 1066, 1084, 1104, 1137, 1170, 1203, 1236, 1511, 1544, 1577, 1610, 1643.
Formula: `requestedHealPerItem = flat + max(0,castle.maxHP)*percentPoints/100; permille rolls convert to percentPoints by /10`.
Sources: HeroEquipStatResolver.RestoreCastleOnCriticalHit @0x534950 [0x534b86..0x534d09]; HeroEquipStatResolver.AccumulateCriticalHeal @0x52f9b0 [0x52f9b0..0x52fd0f]; research/config-tables.json.
Conflicts: A critical-hit description alone does not establish skill, DoT or summon eligibility.
Resolving test: Use flat + percent crit-heal equipment and a damaged Castle. One AoE normal attack critting multiple enemies should use one context latch; compare with two distinct attack contexts.

### restore.crit-event — INFERRED
The previously unresolved guard at0x53de40 reads SummonTreasureDamageRuntime.IsSummonSource, so the enemy critical-restore path excludes summons and requires normal-attack context plus positive damage and the critical flag. The helper also checks resolver enablement, allowed restore context, current attack state, shared latch and living Castle. Complete carrier/copy edge coverage remains inferred.

Numeric IDs (mixed; see evidence tables): 1050, 1066, 1084, 1104, 1137, 1170, 1203, 1236, 1511, 1544, 1577, 1610, 1643.
Formula: unestablished or event condition; see statement/evidence.
Sources: SimpleEnemy.ProcessIncomingDamageHit @0x583950 [0x584d22..0x584d77]; HeroEquipStatResolver.RestoreCastleOnCriticalHit @0x534950 [0x534950..0x534d48]; HeroStatSystem.get_CanTriggerEquipmentNormalAttackRestore @0x554510 [0x554510..0x5545d9]; research/combat-probe-2026-11-10T00-23-51-476Z.ndjson.json.
Conflicts: The unnamed native callee is now resolved; full carrier/copy eligibility still needs isolated tests.
Resolving test: Compare critical basic hit, basic AoE, critical ultimate, poison tick, summon crit, copied hit, immune hit and bonus hit. Capture guard result, context identity, latch before/after and actual HP delta.

### restore.basic-mana — INFERRED
The normal-attack damage path collects per-equipment recovery pieces, heals flat HP and restores flat MP plus a conditional max-MP percentage. Complete invocation frequency for AoE and copied hits is not yet verified.

Numeric IDs (mixed; see evidence tables): 781, 782, 794, 795, 807, 808, 820, 821, 835, 836, 848, 849, 861, 862, 874, 875, 887, 888, 902, 903, 915, 916, 928, 929, 941, 942, 954, 955, 969, 970, 982, 983, 995, 996, 1008, 1009, 1021, 1022, 1036, 1037, 1310, 1311, 1323, 1324, 1336, 1337, 1349, 1350, 1364, 1365, 1048, 1049, 1064, 1065, 1082, 1083, 1103, 1136, 1169, 1202, 1234, 1235, 1510, 1543, 1576, 1609, 1641, 1642, 9997, 9998.
Formula: `pieceMp = mpFlat + (conditionalPercentEnabled ? castle.maxMP*mpPercentPoints/100 : 0)`.
Sources: HeroStatSystem.ApplyNormalAttackDamageFromProjectile @0x540560 [0x542160..0x542345]; HeroEquipStatResolver.CollectOnHitRestorePieces @0x5319b0 [0x5319b0..0x531d25]; HeroEquipStatResolver.AccumulateOnHitFromRolled @0x52fd10 [0x52fd10..0x530027].
Conflicts: None recorded; scope limitations still apply.
Resolving test: With Castle MP depleted and passive regen separately logged, compare one projectile, one AoE with 1/3 targets, bonus shots, misses and immune hits. Count restore pieces and source attack contexts.

### restore.actual-vs-requested — CONFIRMED
Castle recovery code distinguishes requested amounts from the resulting resource delta; capped resources cannot be counted as full requested recovery.

Numeric IDs (mixed; see evidence tables): 781, 782, 794, 795, 807, 808, 820, 821, 835, 836, 848, 849, 861, 862, 874, 875, 887, 888, 902, 903, 915, 916, 928, 929, 941, 942, 954, 955, 969, 970, 982, 983, 995, 996, 1008, 1009, 1021, 1022, 1036, 1037, 1310, 1311, 1323, 1324, 1336, 1337, 1349, 1350, 1364, 1365, 1048, 1049, 1050, 1064, 1065, 1066, 1082, 1083, 1084, 1103, 1104, 1136, 1137, 1169, 1170, 1202, 1203, 1234, 1235, 1236, 1510, 1511, 1543, 1544, 1576, 1577, 1609, 1610, 1641, 1642, 1643, 9997, 9998.
Formula: unestablished or event condition; see statement/evidence.
Sources: CastleBase.Heal @0x4dc1a0 [0x4dc1a0..0x4dc1c3]; CastleBase.RestoreMP @0x4dda60 [0x4dda60..0x4dda91].
Conflicts: Historical captures did not emit recovery; no historical sustain estimate can validate these triggers.
Resolving test: Request 100 recovery at 10 below maximum; meter must record 10. At full resource it must record zero actual recovery.

### restore.passive-mana — CONFIRMED
Passive mana regeneration adds a base 1 MP/s, the speed term and a clamped maximum-mana term. It does not multiply the whole result by speed.

Numeric IDs (global; no intrinsic numeric game ID): global / no intrinsic numeric ID.
Formula: `max(0, 1 + speedBonusPercent/100 + max(0,maximumMana)*clamp(maximumManaPercent,0,10)/100)`.
Sources: CastleBase.CalculateManaRegenPerSecond @0x4dbc30 [0x4dbc30..0x4dbc7f]; research/native-math-samples.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Native fixture: maximumMana=1000,speed=50,maxManaPercent=1 gives 11.5 MP/s.

### cadence.attack-interval — CONFIRMED
For positive runtime base APS, attack speed point sources add; multiplier floors at 0.05. The resulting APS is limited by the weapon speed cap. Blocking gear discards positive contributions source by source while retaining penalties.

Numeric IDs (mixed; see evidence tables): 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1027, 1028, 1029, 1030, 1031, 1032, 1033, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 3001, 3002, 3003, 3004, 3005, 4001, 4002, 4003, 4004, 4005, 4006, 4007, 4008, 4009, 4010, 4011, 4012, 4013, 4014, 4015, 4016, 6001, 6002, 6003, 6004, 0.
Formula: `attackCD = 1/min(normalAttackSpeedLimit, runtimeBaseAPS * max(0.05,1+applicableSpeedPoints/100))`.
Sources: HeroUnit.RecalcAttackCD_ByAtkSpeedBuff @0x514460 [0x514784..0x51496d].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Measure fired events at 0,100,1000 bonus points with identical target access. Test positive+negative sources separately under blocking gear.

### cadence.speed-limit — CONFIRMED
Ordinary normal-attack speed limit is 10 attacks/s. Group 20000504 returns positive infinity from the cap helper.

Numeric IDs (mixed; see evidence tables): 20000504.
Formula: `limit = hasSkillGroup(20000504) ? Infinity : 10`.
Sources: WeaponSkillSpecialRuntime.GetNormalAttackSpeedLimit @0x95b3f0 [0x95b3f0..0x95b48b]; research/config-tables.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Compare runtime cap and fired events above 10 APS with and without group 20000504; separately verify skill-disable behavior.

### cadence.scheduler — UNVERIFIED
CombatAttackCadence.Advance maintains cycle/event state, cancellation, next-start timing and an event budget. One interval is not sufficient to predict exact first-hit or backlog catch-up timing.

Numeric IDs (mixed; see evidence tables): 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1027, 1028, 1029, 1030, 1031, 1032, 1033, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 3001, 3002, 3003, 3004, 3005, 4001, 4002, 4003, 4004, 4005, 4006, 4007, 4008, 4009, 4010, 4011, 4012, 4013, 4014, 4015, 4016, 6001, 6002, 6003, 6004, 0.
Formula: unestablished or event condition; see statement/evidence.
Sources: CombatAttackCadence.Advance @0x4eee30 [0x4eee30..0x4ef257]; HeroStatSystem.ApplyNormalAttackDamageFromProjectile @0x540560 [0x540560..0x542a97].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Log cycle start, dispatch frame, fired projectile and HP-loss time at fixed speed, speed changes mid-cycle, target loss, pause and low FPS. Compare schedule to observed events rather than aggregate DPS.

### cooldown.helper — CONFIRMED
Ordinary reduction helper clamps cooldown reduction to a minimum 20% of base duration; negative reduction increases duration.

Numeric IDs (mixed; see evidence tables): 62, 63, 64, 65, 86, 87, 754, 92, 93, 756, 97, 98, 758, 101, 102, 760, 105, 106, 762, 109, 110, 764, 113, 114, 766, 117, 118, 768, 121, 122, 770, 125, 126, 772, 129, 130, 774, 135, 136, 776, 140, 141, 778, 144, 145, 780, 148, 149, 782, 152, 153, 784, 156, 157, 786, 160, 161, 788, 164, 165, 790, 168, 169, 792, 172, 173, 794, 176, 177, 796, 180, 181, 798, 184, 185, 800, 188, 189, 802, 192, 193, 804, 196, 197, 806, 200, 201, 808, 204, 205, 810, 208, 209, 812, 212, 213, 814, 216, 217, 816, 220, 221, 818, 224, 225, 820, 228, 229, 822, 232, 233, 824, 236, 237, 826, 240, 241, 828, 244, 245, 830, 248, 249, 832, 252, 253, 834, 256, 257, 836, 260, 261, 838, 268, 269, 840, 272, 273, 842, 276, 277, 844, 280, 281, 846, 284, 285, 848, 288, 289, 850, 292, 293, 852, 397, 398, 406, 600, 601, 604, 606, 6005, 668, 669, 670, 671, 672, 673, 674, 675, 676, 677, 678, 679, 680, 681, 682, 683, 684, 685.
Formula: `base<=0 ? 0 : base*max(0.2,1-reductionPoints/100)`.
Sources: HeroStatSystem.ApplyCooldownReducePercentPoints @0x53fc50 [0x53fc50..0x53fc7f]; research/native-math-samples.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Native fixtures: base10,reduction50→5;80→2;150→2;-20→12.

### cooldown.complete-schedule — INFERRED
ComputeFinalCooldownSeconds applies the ordinary floor then adds a separate duration from callee 0x845d50; HeroUnit can also pass through TwinStarChain shared cooldown. Initial CD, mana availability, cast busy state and gear overrides remain separate.

Numeric IDs (mixed; see evidence tables): 62, 63, 64, 65, 86, 87, 754, 92, 93, 756, 97, 98, 758, 101, 102, 760, 105, 106, 762, 109, 110, 764, 113, 114, 766, 117, 118, 768, 121, 122, 770, 125, 126, 772, 129, 130, 774, 135, 136, 776, 140, 141, 778, 144, 145, 780, 148, 149, 782, 152, 153, 784, 156, 157, 786, 160, 161, 788, 164, 165, 790, 168, 169, 792, 172, 173, 794, 176, 177, 796, 180, 181, 798, 184, 185, 800, 188, 189, 802, 192, 193, 804, 196, 197, 806, 200, 201, 808, 204, 205, 810, 208, 209, 812, 212, 213, 814, 216, 217, 816, 220, 221, 818, 224, 225, 820, 228, 229, 822, 232, 233, 824, 236, 237, 826, 240, 241, 828, 244, 245, 830, 248, 249, 832, 252, 253, 834, 256, 257, 836, 260, 261, 838, 268, 269, 840, 272, 273, 842, 276, 277, 844, 280, 281, 846, 284, 285, 848, 288, 289, 850, 292, 293, 852, 397, 398, 406, 600, 601, 604, 606, 6005, 668, 669, 670, 671, 672, 673, 674, 675, 676, 677, 678, 679, 680, 681, 682, 683, 684, 685.
Formula: unestablished or event condition; see statement/evidence.
Sources: HeroStatSystem.ComputeFinalCooldownSeconds @0x545440 [0x545440..0x5455a1]; HeroUnit.GetUltimateCooldownSeconds @0x50ae90 [0x50ae90..0x50afbf]; WeaponSkillSpecialRuntime.ApplySkillCooldownSpeedBonus @0x953be0 [0x953be0..0x953da1].
Conflicts: None recorded; scope limitations still apply.
Resolving test: For one ultimate log base CD, each reduction source, extra-duration callee result, shared-CD result, mana spend and actual successful cast times. Do not schedule solely from wiki CD.

### cooldown.core-overload — CONFIRMED
For an eligible defense tower carrying group 20000461, the special cooldown helper applies max(0,1-p/100) to its input cooldown. It does not divide by (1+p/100).

Numeric IDs (mixed; see evidence tables): 20000461.
Formula: `out = inputCooldown * max(0,1-max(0,parsedPercentPoints)/100)`.
Sources: WeaponSkillSpecialRuntime.ApplySkillCooldownSpeedBonus @0x953be0 [0x953c99..0x953da0]; research/config-tables.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: With p=30, test input10→7 at the helper and observe where that result enters final scheduling.

### damage.defense — CONFIRMED
Defense helper has denominator 1000, not 100.

Numeric IDs (mixed; see evidence tables): 9001, 9002, 9003, 9004, 9027, 9005, 9006, 9007, 9009, 9010, 9011, 9012, 9013, 9014, 9015, 9016, 9017, 9018, 9019, 9020, 9021, 9022, 9023, 9024, 9025, 9026, 10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10009, 10010, 10011, 10012, 10013, 10014, 10015, 10016, 10017, 10018, 10019, 10020, 10021, 10022, 10023, 10024, 10025, 10026, 10027, 10028, 10029, 10030, 10031, 10032, 10033, 10034, 10035, 10036, 10037, 10038, 10039, 10040, 10041, 10042, 10043, 10044, 10045, 99001, 99002, 99003, 99004, 99005, 99006, 99007, 99008, 99009, 99010, 98001, 98002, 98003, 98004, 98005, 98006, 98007, 98008, 98009, 98010, 97001, 97002, 97003, 97004, 97005, 97006, 97007, 97008, 97009, 97010.
Formula: `1000/(1000+max(0,effectiveDefense))`.
Sources: HeroStatSystem.CalculateDefenseDamageMultiplier @0x545090 [0x545090..0x5450aa]; research/native-math-samples.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Native fixtures: defense0→1;1000→0.5;3000→0.25; negative→1.

### damage.combined-mitigation — CONFIRMED
Combined helper adds nonnegative penetration after defense times resistance; it is not implemented as defense*(1-resistance+penetration).

Numeric IDs (mixed; see evidence tables): 9001, 9002, 9003, 9004, 9027, 9005, 9006, 9007, 9009, 9010, 9011, 9012, 9013, 9014, 9015, 9016, 9017, 9018, 9019, 9020, 9021, 9022, 9023, 9024, 9025, 9026, 10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10009, 10010, 10011, 10012, 10013, 10014, 10015, 10016, 10017, 10018, 10019, 10020, 10021, 10022, 10023, 10024, 10025, 10026, 10027, 10028, 10029, 10030, 10031, 10032, 10033, 10034, 10035, 10036, 10037, 10038, 10039, 10040, 10041, 10042, 10043, 10044, 10045, 99001, 99002, 99003, 99004, 99005, 99006, 99007, 99008, 99009, 99010, 98001, 98002, 98003, 98004, 98005, 98006, 98007, 98008, 98009, 98010, 97001, 97002, 97003, 97004, 97005, 97006, 97007, 97008, 97009, 97010.
Formula: `max(0,1000/(1000+max(0,defense))*(1-resist01)+max(0,penetration01))`.
Sources: HeroStatSystem.CalculateCombinedDamageMultiplier @0x544ff0 [0x544ff0..0x54508e]; research/native-math-samples.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Native fixture defense1000,resist0.5,penetration0.1→0.35. Test penetration>1 and negative resistance separately.

### damage.bonus-pools — CONFIRMED
Damage and elemental percent-point pools are clamped separately and multiplied in ApplyDamageBonusPools.

Numeric IDs (mixed; see evidence tables): 774, 813, 823, 824, 825, 826, 827, 841, 880, 890, 891, 892, 893, 894, 908, 947, 957, 958, 959, 960, 961, 975, 1014, 1024, 1025, 1026, 1027, 1028, 1303, 1342, 1352, 1353, 1354, 1355, 1356, 1071, 1089, 1092, 1115, 1118, 1119, 1120, 1121, 1122, 1123, 1148, 1151, 1152, 1153, 1154, 1155, 1156, 1181, 1184, 1185, 1186, 1187, 1188, 1189, 1214, 1217, 1218, 1219, 1220, 1221, 1222, 1247, 1250, 1251, 1252, 1253, 1254, 1255, 1522, 1525, 1526, 1527, 1528, 1529, 1530, 1555, 1558, 1559, 1560, 1561, 1562, 1563, 1588, 1591, 1592, 1593, 1594, 1595, 1596, 1621, 1624, 1625, 1626, 1627, 1628, 1629, 1654, 1657, 1658, 1659, 1660, 1661, 1662, 10004, 10009, 10014, 10021.
Formula: `attackPower * max(0,1+damagePoints/100) * max(0,1+elementPoints/100)`.
Sources: HeroStatSystem.ApplyDamageBonusPools @0x53fc80 [0x53fc80..0x53fcf1].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Set isolated 100 damage points and 100 elemental points; helper predicts 4x attackPower, not 3x.

### damage.complete-order — UNVERIFIED
The complete universal damage formula is unresolved. HeroStatSystem.ComputeHeroSkillDamageForPurpose, projectile snapshot application and SimpleEnemy incoming pipeline have distinct branches. Do not multiply every named bonus indiscriminately.

Numeric IDs (mixed; see evidence tables): 773, 774, 775, 786, 788, 799, 801, 812, 813, 814, 829, 840, 841, 842, 853, 855, 866, 868, 879, 880, 881, 896, 907, 908, 909, 920, 922, 933, 935, 946, 947, 948, 963, 974, 975, 976, 987, 989, 1000, 1002, 1013, 1014, 1015, 1030, 1302, 1303, 1304, 1315, 1317, 1328, 1330, 1341, 1342, 1343, 1358, 1041, 1042, 1057, 1058, 1071, 1075, 1076, 1089, 1092, 1095, 1096, 1115, 1118, 1128, 1129, 1148, 1151, 1161, 1162, 1181, 1184, 1194, 1195, 1214, 1217, 1227, 1228, 1247, 1250, 1502, 1503, 1522, 1525, 1535, 1536, 1555, 1558, 1568, 1569, 1588, 1591, 1601, 1602, 1621, 1624, 1634, 1635, 1654, 1657, 10003, 10004, 10008, 10009, 10013, 10014, 10017, 10020, 10021.
Formula: unestablished or event condition; see statement/evidence.
Sources: HeroStatSystem.ComputeHeroSkillDamageForPurpose @0x545780 [0x545780..0x54b817]; HeroStatSystem.ApplyNormalAttackDamageFromProjectile @0x540560 [0x540560..0x542a97]; SimpleEnemy.ResolveIncomingDamageAmount @0x588330 [0x588330..0x588719].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Capture every intermediate for one noncritical basic hit, one crit and one ultimate against a fixed target: flat attack, attack pool, skill coefficient, damage/element pools, independent/final pool, crit, defense/resist/penetration, incoming modifiers and actual HP delta.

### damage.true — UNVERIFIED
True damage accounting has a separate AllocateActualTrueDamage path. Whether each true-damage source bypasses final boss resistance, damage clamps, caps and transfer modifiers must be verified per source.

Numeric IDs (mixed; see evidence tables): 775, 788, 801, 814, 842, 855, 868, 881, 909, 922, 935, 948, 976, 989, 1002, 1015, 1304, 1317, 1330, 1343, 1042, 1058, 1076, 1096, 1129, 1162, 1195, 1228, 1503, 1536, 1569, 1602, 1635.
Formula: unestablished or event condition; see statement/evidence.
Sources: HeroStatSystem.AllocateActualTrueDamage @0x53efa0 [0x53efa0..0x53efe4]; SimpleEnemy.ProcessIncomingDamageHit @0x583950 [0x583950..0x584f0a].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Compare equal requested ordinary and true hits on a boss with known elemental/final resistance; capture requested value, resolved value, true allocation and actual HP loss.

### damage.minimum-one — CONFIRMED
Positive sub-one damage is raised to one by DamageClampRules; nonpositive input is returned unchanged. The incoming path calls this before FrozenDamage64.

Numeric IDs (mixed; see evidence tables): 9001, 9002, 9003, 9004, 9027, 9005, 9006, 9007, 9009, 9010, 9011, 9012, 9013, 9014, 9015, 9016, 9017, 9018, 9019, 9020, 9021, 9022, 9023, 9024, 9025, 9026, 10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10009, 10010, 10011, 10012, 10013, 10014, 10015, 10016, 10017, 10018, 10019, 10020, 10021, 10022, 10023, 10024, 10025, 10026, 10027, 10028, 10029, 10030, 10031, 10032, 10033, 10034, 10035, 10036, 10037, 10038, 10039, 10040, 10041, 10042, 10043, 10044, 10045, 99001, 99002, 99003, 99004, 99005, 99006, 99007, 99008, 99009, 99010, 98001, 98002, 98003, 98004, 98005, 98006, 98007, 98008, 98009, 98010, 97001, 97002, 97003, 97004, 97005, 97006, 97007, 97008, 97009, 97010.
Formula: `damage<=0 ? damage : max(1,damage)`.
Sources: DamageClampRules.ClampPositiveDamageToMinOne @0x4ef640 [0x4ef640..0x4ef658]; SimpleEnemy.ResolveIncomingDamageAmount @0x588330 [0x5886c5..0x5886e0].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Send isolated requested values 0,0.1,0.9,1,2 through controlled paths; verify late modifiers can still alter the helper result.

### summon.growth — CONFIRMED
Summon base HP/attack grow linearly from clamped base/increase values and max(1,level)-1; these are base calculations before other bonuses.

Numeric IDs (mixed; see evidence tables): 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
Formula: `HP=max(1,max(0,baseHp)+max(0,increaseHp)*(max(1,level)-1)); ATK=max(0,max(0,baseATK)+max(0,increaseATK)*(max(1,level)-1))`.
Sources: SummonerStatResolver.ComputeMaxHp @0x5d5ff0 [0x5d5ff0..0x5d6044]; SummonerStatResolver.ComputeAtk @0x5d5fa0 [0x5d5fa0..0x5d5fed]; research/config-tables.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: For summon7001, baseHp100,increaseHp6: levels1/2/100 predict100/106/694 before bonuses.

### summon.timer — CONFIRMED
Summon timer progress scales delta with a speed multiplier floored at 0.01. This differs from the hero interval floor.

Numeric IDs (mixed; see evidence tables): 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
Formula: `max(0,deltaSeconds)*max(0.01,1+attackSpeedPoints/100)`.
Sources: SummonTreasureDamageRuntime.ComputeAttackTimerProgress @0x5d0b20 [0x5d0b20..0x5d0b4b]; research/native-math-samples.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Native fixtures: delta1,AS100→2;AS-200→0.01;negative delta→0.

### summon.crit — CONFIRMED
Summon critical helper clamps crit multiplier at 1 and multiplies a separate execute-bonus term.

Numeric IDs (mixed; see evidence tables): 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
Formula: `max(0,damage)*max(1,criticalMultiplier)*max(0,1+executeBonusPoints/100)`.
Sources: SummonTreasureDamageRuntime.ComputeCriticalDamage @0x5d0b50 [0x5d0b50..0x5d0b85]; research/native-math-samples.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Native fixture damage100,crit1.5,execute20→180. Do not use this to prove hero crit composition.

### summon.owner — INFERRED
Summon paths take an explicit HeroUnit owner and establish a summon source scope. Root DPS ownership should follow those arguments, not infer from summon ID. Lethal ownership and reward ownership remain distinct.

Numeric IDs (mixed; see evidence tables): 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
Formula: unestablished or event condition; see statement/evidence.
Sources: SummonTreasureDamageRuntime.ResolveHitDamage @0x5d0ea0 [0x5d0ea0..0x5d10ed]; CombatSummonSkillBridge.ApplySingleNormalAttackHit @0x5c4360 [0x5c4360..0x5c4625]; attribution-hooks.js.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Spawn two identical summon types from different heroes; compare SourceHero, explicit damage owner, StatOwnerHeroId and lethal/reward credit.

### summon.count-lifetime — INFERRED
Global summon-count helper sums contributions. Lifetime can come from skill-specific parsing and gear, not just SummonerConfig.AliveTime. Effective simultaneous count/replacement rules and level-source choice remain unresolved.

Numeric IDs (mixed; see evidence tables): 20000486, 20000514, 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
Formula: unestablished or event condition; see statement/evidence.
Sources: WeaponSkillSpecialRuntime.GetGlobalSummonCountBonus @0x959e20 [0x959e20..0x95a231]; WeaponSkillSpecialRuntime.GetSummonLifetimeExtraSeconds @0x95d030 [0x95d030..0x95d144]; SummonerStatResolver.ResolveSkillLifetimeSeconds @0x5d68f0 [0x5d68f0..0x5d6a85]; research/config-tables.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Test base summon count, +1 item, two +1 items, advanced summon item and natural resummon; log spawn/despawn/lifetime and peak simultaneous count by owner.

### summon.archangel — CONFIRMED
Archangel summon multiplier iterates active flag states, checks flag validity, expiration and horizontal distance, sums eligible flag damage bonuses, then returns 1 plus nonnegative summed percentage.

Numeric IDs (mixed; see evidence tables): 3005.
Formula: `1+max(0,sum(eligibleFlagBonusPercent))/100`.
Sources: CaptainAngel_3005.GetSummonDamageMultiplier @0x8705f0 [0x870780..0x870866]; research/config-tables.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Move a summon across the flag horizontal boundary before/after expiration; compare with captain flag active/inactive and multiple eligible states.

### status.cap.100003 — CONFIRMED
Managed status cap uses hard-coded base and default-table baselines; the raw table maximum is not the effective cap.

Numeric IDs (mixed; see evidence tables): 100003.
Formula: `effectiveMax = codeBase + dynamicBonus + max(0,baseMaxFromConfig-dynamicBonus-defaultTableBaseline)`.
Sources: ElementDebuffDamageRuntime.ClampMaxStacksForBuff @0xa11a80 [0xa11b0c..0xa11bfe]; ElementDebuffDamageRuntime.GetManagedBuffDefaultTableMaxStacks @0xa12730 [0xa12730..0xa12805]; research/config-tables.json.
Conflicts: Native default-table baseline for 100003 is 10; serialized MaxStacks is 10; hard-coded base is 10. Dynamic bonus provider at 0xa05f20 is not fully resolved.
Resolving test: With dynamicBonus=0 and packaged table max, expect 10 stacks; repeat after a known cap bonus. Observe actual buff stacks and call arguments.

### status.cap.100006 — CONFIRMED
Managed status cap uses hard-coded base and default-table baselines; the raw table maximum is not the effective cap.

Numeric IDs (mixed; see evidence tables): 100006.
Formula: `effectiveMax = codeBase + dynamicBonus + max(0,baseMaxFromConfig-dynamicBonus-defaultTableBaseline)`.
Sources: ElementDebuffDamageRuntime.ClampMaxStacksForBuff @0xa11a80 [0xa11b0c..0xa11bfe]; ElementDebuffDamageRuntime.GetManagedBuffDefaultTableMaxStacks @0xa12730 [0xa12730..0xa12805]; research/config-tables.json.
Conflicts: Native default-table baseline for 100006 is 15; serialized MaxStacks is 10; hard-coded base is 10. Dynamic bonus provider at 0xa05f20 is not fully resolved.
Resolving test: With dynamicBonus=0 and packaged table max, expect 10 stacks; repeat after a known cap bonus. Observe actual buff stacks and call arguments.

### status.cap.100007 — CONFIRMED
Managed status cap uses hard-coded base and default-table baselines; the raw table maximum is not the effective cap.

Numeric IDs (mixed; see evidence tables): 100007.
Formula: `effectiveMax = codeBase + dynamicBonus + max(0,baseMaxFromConfig-dynamicBonus-defaultTableBaseline)`.
Sources: ElementDebuffDamageRuntime.ClampMaxStacksForBuff @0xa11a80 [0xa11b0c..0xa11bfe]; ElementDebuffDamageRuntime.GetManagedBuffDefaultTableMaxStacks @0xa12730 [0xa12730..0xa12805]; research/config-tables.json.
Conflicts: Native default-table baseline for 100007 is 20; serialized MaxStacks is 20; hard-coded base is 15. Dynamic bonus provider at 0xa05f20 is not fully resolved.
Resolving test: With dynamicBonus=0 and packaged table max, expect 15 stacks; repeat after a known cap bonus. Observe actual buff stacks and call arguments.

### status.cap.100008 — CONFIRMED
Managed status cap uses hard-coded base and default-table baselines; the raw table maximum is not the effective cap.

Numeric IDs (mixed; see evidence tables): 100008.
Formula: `effectiveMax = codeBase + dynamicBonus + max(0,baseMaxFromConfig-dynamicBonus-defaultTableBaseline)`.
Sources: ElementDebuffDamageRuntime.ClampMaxStacksForBuff @0xa11a80 [0xa11b0c..0xa11bfe]; ElementDebuffDamageRuntime.GetManagedBuffDefaultTableMaxStacks @0xa12730 [0xa12730..0xa12805]; research/config-tables.json.
Conflicts: Native default-table baseline for 100008 is 9999; serialized MaxStacks is 9999; hard-coded base is 15. Dynamic bonus provider at 0xa05f20 is not fully resolved.
Resolving test: With dynamicBonus=0 and packaged table max, expect 15 stacks; repeat after a known cap bonus. Observe actual buff stacks and call arguments.

### status.burn-base — CONFIRMED
Managed Burn tick base uses target maxHP floored at1 times0.002 before per-stack/source bonuses, rather than directly trusting the table coefficient.

Numeric IDs (mixed; see evidence tables): 100003.
Formula: `basePerStack = max(1,target.maxHP)*0.002`.
Sources: ElementDebuffDamageRuntime.ComputeTickDamage @0xa12020 [0xa1212e..0xa1219f]; research/config-tables.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: On fixed maxHP targets compare tick-requested damage at 1/2/10 stacks with all bonuses removed; then inspect boss caps and source attribution.

### status.rend-base — CONFIRMED
Managed Rend tick base uses target currentHP at field offset0x378, then applies source bonuses and a further multiplier. It is not the Burn max-HP base.

Numeric IDs (mixed; see evidence tables): 100008.
Formula: `basePerStack = max(0,target.currentHP)*0.002`.
Sources: ElementDebuffDamageRuntime.ComputeTickDamage @0xa12020 [0xa12208..0xa1227a]; research/native-catalog.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Native catalog maps offset0x378 to _currentHp. Vary currentHP at fixed maxHP and vice versa; record the extra multiplier callee0x983a50 before claiming complete Rend damage.

### status.interactions.100005 — UNVERIFIED
寒冷: table duration=5, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.

Numeric IDs (mixed; see evidence tables): 100005.
Formula: unestablished or event condition; see statement/evidence.
Sources: research/config-tables.json; SimpleEnemy.ProcessIncomingDamageHit @0x583950 [0x583950..0x584f0a].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Apply alone and paired with other control statuses; record expiration, reapplication, movement/attack suppression and first-hit effects against normal/elite/boss targets.

### status.interactions.100011 — UNVERIFIED
冰冻: table duration=5, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.

Numeric IDs (mixed; see evidence tables): 100011.
Formula: unestablished or event condition; see statement/evidence.
Sources: research/config-tables.json; SimpleEnemy.ProcessIncomingDamageHit @0x583950 [0x583950..0x584f0a].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Apply alone and paired with other control statuses; record expiration, reapplication, movement/attack suppression and first-hit effects against normal/elite/boss targets.

### status.interactions.100013 — UNVERIFIED
麻痹: table duration=2, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.

Numeric IDs (mixed; see evidence tables): 100013.
Formula: unestablished or event condition; see statement/evidence.
Sources: research/config-tables.json; SimpleEnemy.ProcessIncomingDamageHit @0x583950 [0x583950..0x584f0a].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Apply alone and paired with other control statuses; record expiration, reapplication, movement/attack suppression and first-hit effects against normal/elite/boss targets.

### status.poison-base — CONFIRMED
Before source bonuses and with talent148 absent, Poison uses missing HP capped at half maximum HP, multiplied by0.005. Talent148 replaces this term and talent178 can add another component.

Numeric IDs (mixed; see evidence tables): 100007.
Formula: `basePerStack = min(max(0,max(1,maxHP)-max(0,currentHP)),0.5*max(1,maxHP))*0.005`.
Sources: ElementDebuffDamageRuntime.ComputePoisonStackDamage @0xa11d50 [0xa11e31..0xa11e70].
Conflicts: None recorded; scope limitations still apply.
Resolving test: At maxHP1000, compare currentHP1000/900/500/100: base term0/0.5/2.5/2.5 before stacks, bonuses and target mitigation.

### status.poison-damage — UNVERIFIED
Poison uses ComputePoisonStackDamage and source-specific bonuses; detonation has an explicit doubleBeyondBaseCap input. Exact stack-source snapshot, detonation retention and true conversion require branch verification.

Numeric IDs (mixed; see evidence tables): 100007, 20000505, 20000515.
Formula: unestablished or event condition; see statement/evidence.
Sources: ElementDebuffDamageRuntime.ComputePoisonStackDamage @0xa11d50 [0xa11d50..0xa1201c]; ElementDebuffDamageRuntime.ComputePoisonDetonateDamage @0xa11c00 [0xa11c00..0xa11d43]; ElementDebuffDamageRuntime.ApplyStackSourceBonusesCore @0xa10700 [0xa10700..0xa10eb9].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Apply equal stacks from different attack-power heroes, change stats after application, tick/detonate below/above base cap with/without groups20000505/20000515; record stack contributions and remaining stacks.

### gear.auto-core-icd — CONFIRMED
Auto Core returns while nextAllowedTime>now or ultimate cast is busy; it attempts a passive ultimate cast and only after success sets nextAllowedTime=now+0.5 seconds.

Numeric IDs (mixed; see evidence tables): 20000430.
Formula: `successfulPassiveCast => nextAllowedTime = now+0.5`.
Sources: WeaponSkillSpecialRuntime.TryProcAutoCore @0x96d160 [0x96d288..0x96d3d5]; research/config-tables.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: At high attack speed record eligibility checks, cast attempts, successful casts and state+0x5c. Force no target/busy conditions and confirm failed attempts do not start the 0.5s timer.

### gear.recursion — UNVERIFIED
There is no verified universal rule that bonus hits, chains and automatic skills retrigger all equipment. Separate fired/resolved/direct/copy contexts and recursion guards exist; a call to TryProc is not activation.

Numeric IDs (mixed; see evidence tables): 20000428, 20000416, 20000419, 20000430, 20000454.
Formula: unestablished or event condition; see statement/evidence.
Sources: WeaponSkillSpecialRuntime.TryOnNormalAttackFired @0x96be80 [0x96be80..0x96c9b8]; WeaponSkillSpecialRuntime.TryOnNormalAttackResolved @0x96c9c0 [0x96c9c0..0x96cbdd]; WeaponSkillSpecialRuntime.TryProcRapidFire @0x971bf0 [0x971bf0..0x972007]; HeroStatSystem.ApplyIceRiftAdditionalHit @0x53fd00 [0x53fd00..0x540117].
Conflicts: None recorded; scope limitations still apply.
Resolving test: For each source log parent attack-context ID, fired/resolved/direct/copy flags, proc eligibility, success, queued child events and resulting damage. Test two proc items together and detect loops across delayed callbacks.

### rift.resistance-clamp — CONFIRMED
GetEffectiveElementResist01 clamps the final result to [0,1] when _hasOtherverseFinalResistance is set. Outside that branch it applies only a lower clamp.

Numeric IDs (mixed; see evidence tables): 9012, 9013, 9015, 9016, 9014, 9018, 9017, 9017, 9017, 9021, 9022, 9023, 9024, 9025, 9026.
Formula: `hasOtherverseFinalResistance ? clamp(resolvedResist,0,1) : max(0,resolvedResist)`.
Sources: SimpleEnemy.GetEffectiveElementResist01 @0x579c40 [0x57a256..0x57a282]; research/config-tables.json.
Conflicts: This does not establish how each semicolon-separated BossAttri field maps to runtime resistance.
Resolving test: Compare identical resistance debuffs on a dungeon boss and a normal enemy. Log resolved resistance after all reductions.

### rift.nonlethal-diamonds — UNVERIFIED
No non-lethal diamond award rule has been verified. The discovered Otherverse victory diamond paths are victory-specific and do not prove reward-on-hit. Photosynthesis skill201302 is a separate candidate. Rift naming must be matched to an actual mode ID before applying Otherverse rules.

Numeric IDs (mixed; see evidence tables): 2, 201302, 9012, 9013, 9015, 9016, 9014, 9018, 9017, 9017, 9017, 9021, 9022, 9023, 9024, 9025, 9026.
Formula: unestablished or event condition; see statement/evidence.
Sources: WaveSpawner.SpawnOtherverseVictoryDiamondDrops @0x5f5540 [0x5f5540..0x5f55df]; WaveSpawner.TrySpawnOneOtherverseVictoryDiamond @0x5f8d60 [0x5f8d60..0x5f8f6e]; WaveSpawner.OnOtherverseBossDead @0x5f0fc0 [0x5f0fc0..0x5f1089]; research/config-tables.json; research/config-tables.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: On a living boss record resource award calls with reason/source, HP delta, status source, elapsed time and victory=false. Compare photosynthesis on/off and one/two towers; do not count inventory deltas mixed with spending. Stop before a kill and reconcile actual item2 awards.

### rift.execute-id-conflict — UNVERIFIED
GetExecutionBossMaxHpRatio reads group20000409 and otherwise falls back to0.01, while the visible execution item is group20000422 with a different parameter. The name alone cannot establish this helper governs that item.

Numeric IDs (mixed; see evidence tables): 20000409, 20000422.
Formula: unestablished or event condition; see statement/evidence.
Sources: WeaponSkillSpecialRuntime.GetExecutionBossMaxHpRatio @0x9592c0 [0x9592c0..0x95938f]; research/config-tables.json.
Conflicts: Group20000409 is absent from extracted OtherSkillConfig; do not silently substitute group20000422.
Resolving test: Trace group20000422 attack resolution on a boss at health fractions around1%,2.5%,10%; record actual helper call and parameter row.

### config.wiki-conflicts — CONFIRMED
Independent comparison finds 10 differing skill rows between archived wiki exports and packaged tables. Loaded game dictionaries establish the runtime values for compared fields. Skill100601 CD is45000ms in the running game, wiki30000ms.

Numeric IDs (mixed; see evidence tables): 109, 110, 764, 144, 145, 780, 226, 91, 120, 168.
Formula: unestablished or event condition; see statement/evidence.
Sources: research/archive-audit.json; research/loaded-skill-config.json; research/config-tables.json.
Conflicts: {"table":"SkillConfig","id":109,"groupId":100601,"fields":{"CD":{"wiki":30000,"packaged":45000}}}; {"table":"SkillConfig","id":110,"groupId":100601,"fields":{"CD":{"wiki":30000,"packaged":45000}}}; {"table":"SkillConfig","id":764,"groupId":100601,"fields":{"CD":{"wiki":30000,"packaged":45000}}}; {"table":"SkillConfig","id":144,"groupId":101401,"fields":{"CD":{"wiki":15000,"packaged":20000},"InitCD":{"wiki":5000,"packaged":6000}}}; {"table":"SkillConfig","id":145,"groupId":101401,"fields":{"CD":{"wiki":15000,"packaged":20000},"InitCD":{"wiki":5000,"packaged":6000}}}; {"table":"SkillConfig","id":780,"groupId":101401,"fields":{"CD":{"wiki":15000,"packaged":20000},"InitCD":{"wiki":5000,"packaged":6000}}}; {"table":"OtherSkillConfig","id":226,"groupId":20000512,"fields":{"EffectParam":{"wiki":"200000","packaged":"20000"}}}; {"table":"OtherSkillConfig","id":91,"groupId":30000021,"fields":{"EffectParam":{"wiki":"1","packaged":"10"}}}; {"table":"OtherSkillConfig","id":120,"groupId":30000062,"fields":{"EffectParam":{"wiki":"500","packaged":"1000"}}}; {"table":"OtherSkillConfig","id":168,"groupId":40000045,"fields":{"EffectParam":{"wiki":"100","packaged":"10"}}}
Resolving test: Run node --test tests/mechanics.test.mjs and node research/read-loaded-config.mjs; compare composite(table,GroupId,Id), not row ID alone.

### damage.scalar-profile — CONFIRMED
For the explicitly supplied Fire/Lightning/Poison scalar profile, attack/damage/element pools and coefficient precede critical and supplied conditional multipliers. Zero and positive handbook penetration use different resistance placement. This does not derive gear or missing conditional bonuses.

Numeric IDs (mixed; see evidence tables): 1001, 1002, 1003, 1004, 1005, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1027, 1032, 2001, 2003, 2005, 2008, 3001, 3003, 3004, 6002, 6003.
Formula: `A=flat*max(0,1+ATKpoints/100); B=A*max(0,1+D/100)*max(0,1+E/100)*coefficient*rate; R=1-resist; Q=B*(penetration>0?1:max(0,R))*crit*product(conditionalMultipliers); I=max(0,Q*(penetration>0?max(0,R):1)*independentPoints/100+independentFlat); final=max(0,Q*(penetration>0?max(0,defenseMultiplier*R+penetration):defenseMultiplier)+I)`.
Sources: HeroStatSystem.ComputeHeroSkillDamageForPurpose @0x545780 [0x548f4f..0x54b2fb]; research/scalar-validation.json.
Conflicts: Preliminary formulas that applied resistance twice failed live comparisons; failure evidence is retained in research/damage-stage-comparison.json.
Resolving test: Run node --test tests/combat-mechanics.test.mjs; compare held-out finalDamage for every retained supported-element snapshot. Keep unsupported physical and ice conditions explicit.

### damage.independent-resistance — CONFIRMED
The independent component is added after defense mitigation, but its percentage-derived part still includes the elemental remaining-damage multiplier. Positive penetration defers that multiplier to this branch; zero penetration applied it earlier. It is not a universal resistance-bypassing true-damage rule.

Numeric IDs (mixed; see evidence tables): 775, 788, 801, 814, 842, 855, 868, 881, 909, 922, 935, 948, 976, 989, 1002, 1015, 1304, 1317, 1330, 1343, 1042, 1058, 1076, 1096, 1129, 1162, 1195, 1228, 1503, 1536, 1569, 1602, 1635.
Formula: `independent=max(0,Q*(penetration>0?max(0,1-resist):1)*points/100+flat)`.
Sources: HeroStatSystem.ComputeHeroSkillDamageForPurpose @0x545780 [0x54ae6a..0x54b2a1].
Conflicts: Supersedes any interpretation of independent damage as a multiplicative final bonus or universally resistance-free damage.
Resolving test: Vary defense and resistance independently with nonzero independent points, checking ordinary and independent components separately.

### status.rend-vulnerability — CONFIRMED
A positive incoming hit on a target with Rend is multiplied by1.3 plus the full-stack bonus ratio. At full stacks that bonus helper returns effective cap*0.01.

Numeric IDs (mixed; see evidence tables): 100008.
Formula: `hasRend ? damage*(1.3+fullStackBonusRatio) : damage`.
Sources: ElementDebuffDamageRuntime.ApplyTearVulnerability @0xa10f70 [0xa10f70..0xa110e5]; ElementDebuffDamageRuntime.GetTearFullStackBonusRatio @0xa129c0 [0xa129c0..0xa12bdb].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Compare incoming damage before/after Rend, below and at the effective cap. Recheck copied/transfer contexts separately.

### status.paralysis-vulnerability — CONFIRMED
Positive incoming damage is multiplied by1.3 while the target has buff100013. This runtime multiplier is fixed in the inspected helper.

Numeric IDs (mixed; see evidence tables): 100013.
Formula: `hasParalysis ? damage*1.3 : damage`.
Sources: ParalysisBuffRuntime.ApplyParalysisVulnerability @0xa19f10 [0xa19f10..0xa19fe5].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Compare identical requested damage with/without buff100013 and then with Rend plus paralysis; the inspected dispatcher composes their multipliers.

### restore.shared-volley-state — CONFIRMED
BeginWeaponAttack creates a new AttackState. When sameVolley is true, it copies forceCrit and damageMultiplier and shares the previous EquipmentRestoreState object, containing criticalHealApplied and percentManaApplied.

Numeric IDs (mixed; see evidence tables): 781, 794, 807, 820, 835, 848, 861, 874, 887, 902, 915, 928, 941, 954, 969, 982, 995, 1008, 1021, 1036, 1310, 1323, 1336, 1349, 1364, 1048, 1050, 1064, 1066, 1082, 1084, 1104, 1137, 1170, 1203, 1234, 1236, 1511, 1544, 1577, 1610, 1641, 1643, 9997, 9998.
Formula: `sameVolley => newAttack.equipmentRestore = previousAttack.equipmentRestore`.
Sources: WeaponSkillSpecialRuntime.BeginWeaponAttack @0x9540b0 [0x954145..0x9541a3]; research/resolved-callees.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Log both attack and restore-state object identity for a volley and a fresh attack; verify flat recovery separately from percent/crit latch behavior.

### retrigger.rapidfire-fired — CONFIRMED
Rapid Fire coroutine sets s_inRapidFire around the extra shot and calls the normal-attack-fired dispatcher before FireWeaponRapidFireShot. TryProcRapidFire immediately returns when s_inRapidFire is set. Other fired-dispatch effects therefore require individual checks; Rapid Fire cannot recursively start itself through that guarded call.

Numeric IDs (mixed; see evidence tables): 20000428.
Formula: `extraShot: set s_inRapidFire; TryOnNormalAttackFired(...); FireWeaponRapidFireShot(...); finally restore state`.
Sources: <CoRapidFire>d__322.MoveNext @0x987850 [0x987850..0x987dbe]; WeaponSkillSpecialRuntime.TryProcRapidFire @0x971bf0 [0x971bf0..0x972007].
Conflicts: None recorded; scope limitations still apply.
Resolving test: Record delayed-shot fired callbacks and nested Rapid Fire checks; ensure attempts during the guard do not enqueue another Rapid Fire coroutine. Do not treat an eligibility check as success.

### restore.live-terminal-events — CONFIRMED
The terminal Heal and four-argument RestoreMP overloads now emit actual resource deltas to the meter, including observed zero. Unit sources use the native u: + CachedHeroId ActorKey; system regen stays separate. Nested same-resource deltas are subtracted.

Numeric IDs (mixed; see evidence tables): 781, 782, 794, 795, 807, 808, 820, 821, 835, 836, 848, 849, 861, 862, 874, 875, 887, 888, 902, 903, 915, 916, 928, 929, 941, 942, 954, 955, 969, 970, 982, 983, 995, 996, 1008, 1009, 1021, 1022, 1036, 1037, 1310, 1311, 1323, 1324, 1336, 1337, 1349, 1350, 1364, 1365, 1048, 1049, 1050, 1064, 1065, 1066, 1082, 1083, 1084, 1103, 1104, 1136, 1137, 1169, 1170, 1202, 1203, 1234, 1235, 1236, 1510, 1511, 1543, 1544, 1576, 1577, 1609, 1610, 1641, 1642, 1643, 9997, 9998.
Formula: `actualRecovery=max(0,after-before)-nestedSameResourceRecovery`.
Sources: CastleBase.Heal @0x4dbea0 [0x4dbea0..0x4dc19b]; CastleBase.RestoreMP @0x4dd5d0 [0x4dd5d0..0x4dda04]; recovery-hooks.js; research/combat-probe-2026-11-10T00-23-51-476Z.ndjson.json; research/restoration-event-validation.json; research/restoration-delivery-validation.json.
Conflicts: None recorded; scope limitations still apply.
Resolving test: Run recovery-hook tests, then the production capture check. Verify full-resource requests record zero, cap-limited requests record the observed delta and MP spending is not mistaken for recovery.


## HR01 follow-up — 2026-11-10T00:54:24.737Z

Status: **partially resolved; blocked by controlled live tests**. See [HR01_RESULT.md](research/HR01_RESULT.md). Four confirmed narrow findings added; Castle registration entry point corrected. Total:58 findings (41 confirmed,6 inferred,11 unverified).44 offline tests passed. Game was closed; no live coverage added. Contributor eligibility across unit classes, elite predicate0x5a2230 and final Castle damage-path coverage remain unresolved. New build-guarded helpers emulate binary32 mitigation and HP ratio/refill updates. Existing contradictory direct PushTeamBonuses-to-Castle inference is superseded by PushCastleHpBonus. Historical material below/above is retained; this dated update takes precedence for HR01. No HR02 work authorized or started.

## HR01 live update — 2026-11-10T01:04:12.916Z

Predicate0x5a2230 resolved: runtime rarity>=2 OR Unity-valid parent MonsterEnhancementRuntime._isEnhanced, for a valid enemy.24 controlled native mitigation cases and18 observed calculations match bit-for-bit;36 native contributor-addition field results match.56 tests pass. Controlled deployment remains blocked by two game-window screenshot timeouts; normal-enhanced/rarity2 and HP-change cases remain untested. See research/HR01_LIVE_RESULT.md. Earlier game-closed and unresolved-predicate statements are historical and superseded. HR01 only; no HR02 continuation.

HR01 manual War Giant1031 trial: removal/redeployment confirmed for the observed setup. Contribution100 HP% points,22 General DR points,30 Elite/Boss and30 Ranged points; exact restoration with new contributor key. MaxHP17080184 →16255135 →17080184. Preview calls added no equipment contribution. Full HP only; other classes pending. Evidence: research/hr01-war-giant-test.json. Observer remains running.

HR01 manual Solar2013 trial — 2026-11-10T01:16:37.084Z: confirmed for observed setup. Removal41794/redeployment44907 restore both pools exactly with distinct keys. MaxHP17080184 →15217222 →17080184. Raw contribution225.8 HP points,22 general DR,29.9 boss/ranged DR,15 melee DR (rounded here; exact binary32 values and deltas in research/hr01-solar-test.json). Preview calls did not add contribution. Symmetry, isolation and one-aggregate-ULP consistency assertions passed. Calculator database updated; no universal tower rule or new arithmetic formula inferred. Captain test next; summon, damaged HP and additional attacker categories remain pending. Observer continues; prior UI blocker is overcome for manual hero/tower testing.

HR01 manual Archangel3005 trial — 2026-11-10T01:22:25.725Z: captain registration lifecycle confirmed, nonzero contribution still unverified. Both captured SetEquipmentContributor calls carry all-zero12-field bonus. Bench release88847 clears key-13994; redeploy89947/89948 registers key-981206 with enableEquipSnapshot=true. Neither has immediate pool/HP delta. Preview also no delta. Separate non-equipment key-2200452 temporarily changes HP points by30; do not attribute that to captain equipment. No-op removals are suppressed by observer, so release/key clearing is the retained removal evidence. All fixture assertions passed; calculator evidence updated without inferring captain exclusion. Next: one unused HP% item on Archangel, then repeat bench/redeploy. Source: research/hr01-archangel-test.json. Stay on HR01.

HR01 Archangel nonzero Ever Faith trial — 2026-11-10T01:26:34.141Z: CONFIRMED for observed captain/setup. Raw96 HP points (user-reported50+46),4 general DR and15 boss/melee/ranged DR; other fields zero. Equip115440, remove117558 and redeploy118456 match all12 immediate pool deltas exactly. Key-981206 clears; newkey-1174050 registers. Equipment pool restores exactly; overall HP settles back to17872232 after separate temporary30-point key-2200452 returns. All HP mutations start full, so damaged ratio remains pending. Previous zero-bonus test does not imply exclusion. Fixture research/hr01-archangel-hp-test.json, analyzer assertions passed. Calculator evidence database updated; no class-wide formula inferred. Next: damaged-Castle contributor change using current Archangel equipment; summon and additional attacker categories remain open. HR01 only.

HR01 validation after nonzero captain integration:5/5 targeted regression tests passed (castle-hr01-manual and castle-hr01-live), including42 prior native/live mitigation comparisons and separation of temporary HP contributors.

HR01 damaged-Castle manual test blocked — 2026-11-10T01:28:58.072Z: user confirms combat prevents roster changes. No bench/redeploy-while-damaged trial occurred; observer contains0 natural maxHP-change events starting at positive below-full HP at this check. Native binary32 ratio rule remains confirmed at code level; damaged live validation remains unverified. Alternative next protocol: unchanged lineup/gear,60seconds of ordinary combat while visibly below full HP; evaluate naturally occurring maxHP-bonus changes if captured. Do not infer success from elapsed time or absence of events. Observer remains running until its scheduled stop. Details: research/hr01-damaged-castle-test-status.json.

HR01 natural damaged-Castle trial — 2026-11-10T01:33:04.709Z: {"hpUpdates":112,"belowFullHpUpdates":10,"maxHpChanges":16,"qualifying":0,"belowFullSnapshots":3}. User reports healing maintained full HP. Captured brief below-full states do not coincide with maxHP changes; damaged-maxHP ratio validation remains inconclusive. No formula promoted. Evidence research/hr01-natural-damaged-test.json. Next: summon lifecycle/contributor correlation with existing roster; observer being extended using archived SummonUnit metadata, without extraction or gameplay writes.
