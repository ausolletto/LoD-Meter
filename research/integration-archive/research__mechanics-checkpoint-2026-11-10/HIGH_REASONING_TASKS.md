# Higher-reasoning tasks

Routine update 2026-11-10T00:58:01.866Z: all ten presets are now located in heroSelect.teams in both the current read-only save and project snapshot; all300 equipment references resolve. Fifteen requested labels have ID mappings via archived localization/current extracted keys. Thirty-eight test protocols are prepared, none executed. See ROUTINE_RESEARCH.md, TEST_MATRICES.md and their research JSON artifacts. Earlier not-located statements below are historical and superseded. HR01 native analysis/live experiments remain reserved for the higher-reasoning model. Previous checkpoint files are preserved at research/checkpoint-history/2026-11-10T00-58-01-866Z.


Checkpoint 2026-11-10T00:43:49.737Z. Project: `C:\Users\<USER>\Documents\ChatGPT\Legend of Defenders`.

Do not switch models or launch these automatically. Reuse verified helpers and extraction. All addresses are build-relative RVAs for hashes in MECHANICS_EVIDENCE.json. Ten preset definitions were not located; impact is qualitative. CONFIRMED, INFERRED, UNVERIFIED and CONTRADICTED have separate meanings in the evidence ledger. Selected assembly below is navigation, not standalone complete dataflow proof.

## HR01 — Castle contributor eligibility, attacker classification and rounding

**Manual update 2026-11-10: War Giant1031, Solar2013 and Archangel3005 now have controlled nonzero contributor evidence.** Archangel initially registered a zero bonus; the subsequent Ever Faith trial registered96 HP points plus4 general/15 boss/melee/ranged DR points, removed and restored exactly. See research/hr01-archangel-hp-test.json and the latest RESEARCH_CHECKPOINT.md entries. This confirms the observed setups only. Next: damaged-Castle contributor change; summon eligibility and isolated additional attacker categories remain open. Earlier UI-blocked status below is historical for these completed manual tests.

**Latest 2026-11-10T01:04:12.916Z: predicate resolved; controlled deployment UI blocked.** Read research/HR01_LIVE_RESULT.md.24 native/18 combat calculations match;56 tests pass. Parent enhancement is included in Elite classification. Prior unresolved-predicate notes below are superseded.

**Updated 2026-11-10T00:54:24.737Z: blocked_missing_controlled_test.** Read research/HR01_RESULT.md first. PushCastleHpBonus is the Castle registration route; old PushTeamBonuses inference below is superseded. Four new narrow confirmations and binary32 calculator helpers are recorded in MECHANICS_EVIDENCE.json. Native predicate0x5a2230 and the live unit/attacker matrix remain open.44 offline tests pass; no new live test was possible with the game closed.
Priority 1. Highest: affects survival/EHP ranking across all ten presets. Exact preset scores unavailable: current scenario has no units.

Question: Which deployed hero/tower/captain/summon sources register, which special pool applies to each attack, and where does float rounding occur?
Unknown: Registration lifecycle; boss/elite/ranged flags by incoming path; rounding, shields and bypass outside the verified helper.
Why higher reasoning: Cross-caller lifetime and classification analysis is needed; P/(100+P) itself is already native-verified.
Next: Trace ApplyIfCastleTarget and SimpleEnemy classification into ApplyFromStatBonus. Pair contributor keys with deploy/bench changes.
Validation: Record raw damage, flags, chosen pool/rates and Castle HP delta. Use general100/elite100/ranged900 as a discriminating helper case; isolate healing/shields.
Calculator blocking: Blocks reliable survival optimization; not outgoing scalar damage.
Dependencies: None; reuse existing evidence.

Minimal evidence:
- **CONFIRMED** `castle.contributor-sum`: Registered CastleBonus contributors are summed field by field. EquipmentTotal is the subset marked equipment. Registration/removal, rather than ownership in the save, determines participation. Formula: `total[field] = sum(registeredContributors[field])`. Numeric IDs: 777, 778, 790, 791, 800, 803, 804, 816, 817, 831, 832, 844, 845, 857, 858, 867, 870, 871, 883, 884, 898, 899, 911, 912, 924, 925, 934, 937, 938, 950, 951, 965, 966, 978, 979, 991, 992, 1001, 1004, 1005, 1017, 1018, 1032, 1033, 1306, 1307, 1319, 1320, 1329, 1332, 1333, 1345, 1346, 1360, 1361, 1044, 1045, 1051, 1053, 1054, 1060, 1061, 1067, 1069, 1070, 1078, 1079, 1085, 1087, 1088, 1091, 1098, 1099, 1105, 1107, 1108, 1117, 1131, 1132, 1138, 1140, 1141, 1150, 1164, 1165, 1171, 1173, 1174, 1183, 1197, 1198, 1204, 1206, 1207, 1216, 1230, 1231, 1237, 1239, 1240, 1249, 1505, 1506, 1512, 1514, 1515, 1524, 1538, 1539, 1545, 1547, 1548, 1557, 1571, 1572, 1578, 1580, 1581, 1590, 1604, 1605, 1611, 1613, 1614, 1623, 1637, 1638, 1644, 1646, 1647, 1656, 10010.
- **CONFIRMED** `castle.hp`: Castle HP applies the shared flat pool before the shared HP percent pool. Formula: `maxHP = max(1, (max(1, baseMaxHP) + total.hpFlat) * (1 + total.hpPctPoints/100))`. Numeric IDs: 777, 790, 800, 803, 816, 831, 844, 857, 867, 870, 883, 898, 911, 924, 934, 937, 950, 965, 978, 991, 1001, 1004, 1017, 1032, 1306, 1319, 1329, 1332, 1345, 1360, 1044, 1060, 1078, 1091, 1098, 1117, 1131, 1150, 1164, 1183, 1197, 1216, 1230, 1249, 1505, 1524, 1538, 1557, 1571, 1590, 1604, 1623, 1637, 1656, 10010.
- **INFERRED** `castle.deployed-eligibility`: HeroStatSystem.PushTeamBonuses and ReleaseGlobalBonusContributions connect unit equipment to shared manager contributors; exact eligibility for captains, tower slots, inactive objects and summons still needs controlled observation.  Numeric IDs: 777, 778, 790, 791, 800, 803, 804, 816, 817, 831, 832, 844, 845, 857, 858, 867, 870, 871, 883, 884, 898, 899, 911, 912, 924, 925, 934, 937, 938, 950, 951, 965, 966, 978, 979, 991, 992, 1001, 1004, 1005, 1017, 1018, 1032, 1033, 1306, 1307, 1319, 1320, 1329, 1332, 1333, 1345, 1346, 1360, 1361, 1044, 1045, 1051, 1053, 1054, 1060, 1061, 1067, 1069, 1070, 1078, 1079, 1085, 1087, 1088, 1091, 1098, 1099, 1105, 1107, 1108, 1117, 1131, 1132, 1138, 1140, 1141, 1150, 1164, 1165, 1171, 1173, 1174, 1183, 1197, 1198, 1204, 1206, 1207, 1216, 1230, 1231, 1237, 1239, 1240, 1249, 1505, 1506, 1512, 1514, 1515, 1524, 1538, 1539, 1545, 1547, 1548, 1557, 1571, 1572, 1578, 1580, 1581, 1590, 1604, 1605, 1611, 1613, 1614, 1623, 1637, 1638, 1644, 1646, 1647, 1656, 10010.
- **CONFIRMED** `mitigation.points`: Nonnegative points convert to a reduction rate with diminishing returns and no finite 100% cap in this helper. Formula: `rate = max(0,p)/(100+max(0,p))`. Numeric IDs: 778, 791, 804, 817, 832, 845, 858, 871, 884, 899, 912, 925, 938, 951, 966, 979, 992, 1005, 1018, 1033, 1307, 1320, 1333, 1346, 1361, 1045, 1051, 1053, 1054, 1061, 1067, 1069, 1070, 1079, 1085, 1087, 1088, 1099, 1105, 1107, 1108, 1132, 1138, 1140, 1141, 1165, 1171, 1173, 1174, 1198, 1204, 1206, 1207, 1231, 1237, 1239, 1240, 1506, 1512, 1514, 1515, 1539, 1545, 1547, 1548, 1572, 1578, 1580, 1581, 1605, 1611, 1613, 1614, 1638, 1644, 1646, 1647.
- **CONFIRMED** `mitigation.categories`: Elite/Boss takes precedence over attack range. Only one special pool is used, multiplied with general mitigation. Formula: `s = isEliteOrBoss ? max(0,elite) : isRanged ? max(0,ranged) : max(0,melee); final=max(0,max(0,raw*(1-rate(general)))*(1-rate(s)))`. Numeric IDs: 778, 791, 804, 817, 832, 845, 858, 871, 884, 899, 912, 925, 938, 951, 966, 979, 992, 1005, 1018, 1033, 1307, 1320, 1333, 1346, 1361, 1045, 1051, 1053, 1054, 1061, 1067, 1069, 1070, 1079, 1085, 1087, 1088, 1099, 1105, 1107, 1108, 1132, 1138, 1140, 1141, 1165, 1171, 1173, 1174, 1198, 1204, 1206, 1207, 1231, 1237, 1239, 1240, 1506, 1512, 1514, 1515, 1539, 1545, 1547, 1548, 1572, 1578, 1580, 1581, 1605, 1611, 1613, 1614, 1638, 1644, 1646, 1647.
- **UNVERIFIED** `mitigation.attacker-classification`: Exact elite/boss and ranged classification for every attack path remains unverified. Do not infer ranged from projectile visuals or stack Elite+Ranged.  Numeric IDs: 9003, 9012, 9013, 9014, 9015, 9016, 9017, 9018, 9019, 9020, 9021, 9022, 9023, 9024, 9025, 9026, 10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10009, 10010, 10011, 10012, 10013, 10014, 10015, 10016, 10017, 10018, 10019, 10020, 10021, 10022, 10023, 10024, 10025, 10026, 10027, 10028, 10029, 10030, 10031, 10032, 10033, 10034, 10035, 10036, 10037, 10038, 10039, 10040, 10041, 10042, 10043, 10044, 10045, 99009, 99010, 98009, 98010, 97009, 97010.

`SimpleEnemy.ApplyCastleDamageMitigationIfNeeded` @`0x56cb60` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x56cb60  mov qword ptr [rsp + 8], rbx
0x56cb65  mov qword ptr [rsp + 0x10], rsi
0x56cb6f  cmp byte ptr [rip + 0x3df4747], 0
0x56cb90  call 0x7fff949896b0 ; RVA 0x3796b0
0x56cbb7  call 0x7fff949889e0 ; RVA 0x3789e0
0x56cbc3  cmp dword ptr [rcx + 0xe4], 0
0x56cbcc  call 0x7fff949899f0 ; RVA 0x3799f0
0x56cbd9  call 0x7fff97620a60 ; RVA 0x3010a60
0x56cbe1  test al, al
```

`CastleBase.ApplyCastleHpBonusNow` @`0x4db660` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x4db660  mov rax, rsp
0x4db663  mov qword ptr [rax + 8], rbx
0x4db673  cmp byte ptr [rip + 0x3e85854], 0
0x4db6aa  call 0x7fff949896b0 ; RVA 0x3796b0
0x4db6c9  maxss xmm9, dword ptr [rbx + 0x68]
0x4db6d5  cmp byte ptr [rip + 0x3e858c5], 0
0x4db6ef  call 0x7fff949896b0 ; RVA 0x3796b0
0x4db713  cmp dword ptr [rcx + 0xe4], 0
0x4db71c  call 0x7fff949899f0 ; RVA 0x3799f0
```

`CastleIncomingDamageMitigation.PointsToMitigationRate` @`0x4e4830` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x4e4830  xorps xmm2, xmm2
0x4e4833  xorps xmm1, xmm1
0x4e4836  maxss xmm2, xmm0
0x4e483a  comiss xmm1, xmm2
0x4e4842  addss xmm1, dword ptr [rip + 0x2f32492]
0x4e484a  divss xmm2, xmm1
0x4e4855  ret
0x4e4856  int3
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR02 — Terminal PreparedHit-to-HP discrepancy
Priority 2. High: all damage presets and measured/simulated agreement.

Question: What explains2145 unmatched calls of12103 paired terminal calls?
Unknown: Death Gaze/mark state; target multipliers; nested pairing, lifetime identity, overkill and flags.
Why higher reasoning: Must distinguish mechanics from telemetry mispairing without fitting correction ratios.
Next: Carry unique hit IDs across Commit, final resolved amount and HP mutation. Observe mark selection without invoking mutating helpers.
Validation: Retain all pairs/failures; compare held-out HP deltas with target state, nested deltas and min-one/frozen order.
Calculator blocking: Blocks full independent DPS agreement.
Dependencies: None; reuse existing evidence.

Minimal evidence:
- **UNVERIFIED** `damage.complete-order`: The complete universal damage formula is unresolved. HeroStatSystem.ComputeHeroSkillDamageForPurpose, projectile snapshot application and SimpleEnemy incoming pipeline have distinct branches. Do not multiply every named bonus indiscriminately.  Numeric IDs: 773, 774, 775, 786, 788, 799, 801, 812, 813, 814, 829, 840, 841, 842, 853, 855, 866, 868, 879, 880, 881, 896, 907, 908, 909, 920, 922, 933, 935, 946, 947, 948, 963, 974, 975, 976, 987, 989, 1000, 1002, 1013, 1014, 1015, 1030, 1302, 1303, 1304, 1315, 1317, 1328, 1330, 1341, 1342, 1343, 1358, 1041, 1042, 1057, 1058, 1071, 1075, 1076, 1089, 1092, 1095, 1096, 1115, 1118, 1128, 1129, 1148, 1151, 1161, 1162, 1181, 1184, 1194, 1195, 1214, 1217, 1227, 1228, 1247, 1250, 1502, 1503, 1522, 1525, 1535, 1536, 1555, 1558, 1568, 1569, 1588, 1591, 1601, 1602, 1621, 1624, 1634, 1635, 1654, 1657, 10003, 10004, 10008, 10009, 10013, 10014, 10017, 10020, 10021.
- **CONFIRMED** `damage.minimum-one`: Positive sub-one damage is raised to one by DamageClampRules; nonpositive input is returned unchanged. The incoming path calls this before FrozenDamage64. Formula: `damage<=0 ? damage : max(1,damage)`. Numeric IDs: 9001, 9002, 9003, 9004, 9027, 9005, 9006, 9007, 9009, 9010, 9011, 9012, 9013, 9014, 9015, 9016, 9017, 9018, 9019, 9020, 9021, 9022, 9023, 9024, 9025, 9026, 10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10009, 10010, 10011, 10012, 10013, 10014, 10015, 10016, 10017, 10018, 10019, 10020, 10021, 10022, 10023, 10024, 10025, 10026, 10027, 10028, 10029, 10030, 10031, 10032, 10033, 10034, 10035, 10036, 10037, 10038, 10039, 10040, 10041, 10042, 10043, 10044, 10045, 99001, 99002, 99003, 99004, 99005, 99006, 99007, 99008, 99009, 99010, 98001, 98002, 98003, 98004, 98005, 98006, 98007, 98008, 98009, 98010, 97001, 97002, 97003, 97004, 97005, 97006, 97007, 97008, 97009, 97010.
- **CONFIRMED** `status.rend-vulnerability`: A positive incoming hit on a target with Rend is multiplied by1.3 plus the full-stack bonus ratio. At full stacks that bonus helper returns effective cap*0.01. Formula: `hasRend ? damage*(1.3+fullStackBonusRatio) : damage`. Numeric IDs: 100008.
- **CONFIRMED** `status.paralysis-vulnerability`: Positive incoming damage is multiplied by1.3 while the target has buff100013. This runtime multiplier is fixed in the inspected helper. Formula: `hasParalysis ? damage*1.3 : damage`. Numeric IDs: 100013.
- **CONFIRMED** `rift.resistance-clamp`: GetEffectiveElementResist01 clamps the final result to [0,1] when _hasOtherverseFinalResistance is set. Outside that branch it applies only a lower clamp. Formula: `hasOtherverseFinalResistance ? clamp(resolvedResist,0,1) : max(0,resolvedResist)`. Numeric IDs: 9012, 9013, 9015, 9016, 9014, 9018, 9017, 9017, 9017, 9021, 9022, 9023, 9024, 9025, 9026.

`ElementDebuffDamageRuntime.GetTearFullStackBonusRatio` @`0xa129c0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0xa129c0  push rsi
0xa129c2  sub rsp, 0x20
0xa129c6  cmp byte ptr [rip + 0x3950bb7], 0
0xa129d9  call 0x7fff949896b0 ; RVA 0x3796b0
0xa129e5  call 0x7fff949896b0 ; RVA 0x3796b0
0xa129f1  call 0x7fff949896b0 ; RVA 0x3796b0
0xa129fd  call 0x7fff949896b0 ; RVA 0x3796b0
0xa12a09  call 0x7fff949896b0 ; RVA 0x3796b0
0xa12a15  call 0x7fff949896b0 ; RVA 0x3796b0
```

`HeroStatSystem.ComputeHeroSkillDamageForPurpose` @`0x545780` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x545780  mov rax, rsp
0x545783  mov byte ptr [rax + 0x20], r9b
0x5457f0  cmp byte ptr [rip + 0x3e1b981], 0
0x545804  call 0x7fff949896b0 ; RVA 0x3796b0
0x545810  call 0x7fff949896b0 ; RVA 0x3796b0
0x54581c  call 0x7fff949896b0 ; RVA 0x3796b0
0x545828  call 0x7fff949896b0 ; RVA 0x3796b0
0x545834  call 0x7fff949896b0 ; RVA 0x3796b0
0x545840  call 0x7fff949896b0 ; RVA 0x3796b0
```

`SimpleEnemy.ResolveIncomingDamageAmount` @`0x588330` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x588330  mov qword ptr [rsp + 0x20], rbp
0x588335  push rsi
0x58833d  cmp byte ptr [rip + 0x3dd900d], 0
0x588361  call 0x7fff949896b0 ; RVA 0x3796b0
0x58836d  call 0x7fff949896b0 ; RVA 0x3796b0
0x588379  call 0x7fff949896b0 ; RVA 0x3796b0
0x588385  call 0x7fff949896b0 ; RVA 0x3796b0
0x588391  cmp byte ptr [rip + 0x3dd8fba], 0
0x5883a1  call 0x7fff949896b0 ; RVA 0x3796b0
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR03 — Physical/Ice, crit, final and true damage branches
Priority 2. High: unsupported damage profiles and stat-derived prediction.

Question: Which direct bonuses remain outside ApplyMulPercent, and how do crit, elite/boss, final and true sources compose?
Unknown: Physical/Ice direct additions; Crit Rate/Damage derivation; zero-penetration/nonzero-independent live coverage; source-specific true bypass/caps/rounding.
Why higher reasoning: Large branched dataflow across multiple routes; labels are insufficient.
Next: Trace by-reference writes in ComputeHeroSkillDamageForPurpose on one carrier/target before extending supported profiles.
Validation: Predeclare profiles; hold finalDamage out. Vary defense, resistance, penetration, independent component and crit separately; retain every row.
Calculator blocking: Blocks unsupported profiles and equipped-stat calculator.
Dependencies: HR02

Minimal evidence:
- **CONFIRMED** `damage.scalar-profile`: For the explicitly supplied Fire/Lightning/Poison scalar profile, attack/damage/element pools and coefficient precede critical and supplied conditional multipliers. Zero and positive handbook penetration use different resistance placement. This does not derive gear or missing conditional bonuses. Formula: `A=flat*max(0,1+ATKpoints/100); B=A*max(0,1+D/100)*max(0,1+E/100)*coefficient*rate; R=1-resist; Q=B*(penetration>0?1:max(0,R))*crit*product(conditionalMultipliers); I=max(0,Q*(penetration>0?max(0,R):1)*independentPoints/100+independentFlat); final=max(0,Q*(penetration>0?max(0,defenseMultiplier*R+penetration):defenseMultiplier)+I)`. Numeric IDs: 1001, 1002, 1003, 1004, 1005, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1027, 1032, 2001, 2003, 2005, 2008, 3001, 3003, 3004, 6002, 6003.
- **CONFIRMED** `damage.independent-resistance`: The independent component is added after defense mitigation, but its percentage-derived part still includes the elemental remaining-damage multiplier. Positive penetration defers that multiplier to this branch; zero penetration applied it earlier. It is not a universal resistance-bypassing true-damage rule. Formula: `independent=max(0,Q*(penetration>0?max(0,1-resist):1)*points/100+flat)`. Numeric IDs: 775, 788, 801, 814, 842, 855, 868, 881, 909, 922, 935, 948, 976, 989, 1002, 1015, 1304, 1317, 1330, 1343, 1042, 1058, 1076, 1096, 1129, 1162, 1195, 1228, 1503, 1536, 1569, 1602, 1635.
- **UNVERIFIED** `damage.true`: True damage accounting has a separate AllocateActualTrueDamage path. Whether each true-damage source bypasses final boss resistance, damage clamps, caps and transfer modifiers must be verified per source.  Numeric IDs: 775, 788, 801, 814, 842, 855, 868, 881, 909, 922, 935, 948, 976, 989, 1002, 1015, 1304, 1317, 1330, 1343, 1042, 1058, 1076, 1096, 1129, 1162, 1195, 1228, 1503, 1536, 1569, 1602, 1635.
- **CONFIRMED** `damage.bonus-pools`: Damage and elemental percent-point pools are clamped separately and multiplied in ApplyDamageBonusPools. Formula: `attackPower * max(0,1+damagePoints/100) * max(0,1+elementPoints/100)`. Numeric IDs: 774, 813, 823, 824, 825, 826, 827, 841, 880, 890, 891, 892, 893, 894, 908, 947, 957, 958, 959, 960, 961, 975, 1014, 1024, 1025, 1026, 1027, 1028, 1303, 1342, 1352, 1353, 1354, 1355, 1356, 1071, 1089, 1092, 1115, 1118, 1119, 1120, 1121, 1122, 1123, 1148, 1151, 1152, 1153, 1154, 1155, 1156, 1181, 1184, 1185, 1186, 1187, 1188, 1189, 1214, 1217, 1218, 1219, 1220, 1221, 1222, 1247, 1250, 1251, 1252, 1253, 1254, 1255, 1522, 1525, 1526, 1527, 1528, 1529, 1530, 1555, 1558, 1559, 1560, 1561, 1562, 1563, 1588, 1591, 1592, 1593, 1594, 1595, 1596, 1621, 1624, 1625, 1626, 1627, 1628, 1629, 1654, 1657, 1658, 1659, 1660, 1661, 1662, 10004, 10009, 10014, 10021.
- **CONFIRMED** `damage.combined-mitigation`: Combined helper adds nonnegative penetration after defense times resistance; it is not implemented as defense*(1-resistance+penetration). Formula: `max(0,1000/(1000+max(0,defense))*(1-resist01)+max(0,penetration01))`. Numeric IDs: 9001, 9002, 9003, 9004, 9027, 9005, 9006, 9007, 9009, 9010, 9011, 9012, 9013, 9014, 9015, 9016, 9017, 9018, 9019, 9020, 9021, 9022, 9023, 9024, 9025, 9026, 10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10009, 10010, 10011, 10012, 10013, 10014, 10015, 10016, 10017, 10018, 10019, 10020, 10021, 10022, 10023, 10024, 10025, 10026, 10027, 10028, 10029, 10030, 10031, 10032, 10033, 10034, 10035, 10036, 10037, 10038, 10039, 10040, 10041, 10042, 10043, 10044, 10045, 99001, 99002, 99003, 99004, 99005, 99006, 99007, 99008, 99009, 99010, 98001, 98002, 98003, 98004, 98005, 98006, 98007, 98008, 98009, 98010, 97001, 97002, 97003, 97004, 97005, 97006, 97007, 97008, 97009, 97010.

`HeroStatSystem.ComputeHeroSkillDamageForPurpose` @`0x545780` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x545780  mov rax, rsp
0x545783  mov byte ptr [rax + 0x20], r9b
0x5457f0  cmp byte ptr [rip + 0x3e1b981], 0
0x545804  call 0x7fff949896b0 ; RVA 0x3796b0
0x545810  call 0x7fff949896b0 ; RVA 0x3796b0
0x54581c  call 0x7fff949896b0 ; RVA 0x3796b0
0x545828  call 0x7fff949896b0 ; RVA 0x3796b0
0x545834  call 0x7fff949896b0 ; RVA 0x3796b0
0x545840  call 0x7fff949896b0 ; RVA 0x3796b0
```

`HeroStatSystem.AllocateActualTrueDamage` @`0x53efa0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x53efa0  movaps xmm4, xmm0
0x53efa3  movaps xmm3, xmm2
0x53efa9  comiss xmm4, xmm0
0x53efae  comiss xmm1, xmm0
0x53efb3  comiss xmm3, xmm0
0x53efb8  divss xmm1, xmm4
0x53efbc  comiss xmm0, xmm1
0x53efc9  comiss xmm1, xmm2
0x53efd1  mulss xmm1, xmm3
```

`HeroStatSystem.CalculateCombinedDamageMultiplier` @`0x544ff0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x544ff0  sub rsp, 0x58
0x544ff4  cmp byte ptr [rip + 0x3e1c187], 0
0x54501e  call 0x7fff949896b0 ; RVA 0x3796b0
0x545031  cmp dword ptr [rcx + 0xe4], 0
0x54503a  call 0x7fff949899f0 ; RVA 0x3799f0
0x54504a  maxss xmm1, xmm8
0x545058  addss xmm1, xmm2
0x54505c  divss xmm2, xmm1
0x545068  subss xmm1, xmm7
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR04 — Restoration activation matrix and latch ownership
Priority 3. High: sustain, attack-speed value and farming survival.

Question: Which basic, bonus, chain, skill, summon, tower and cannon events consume crit-HP/percent-MP latches, and which flat pieces repeat?
Unknown: Carrier/copy/suppression eligibility; AoE frequency; multiple affixes; ICD/caps beyond latches; positive HP recovery live coverage.
Why higher reasoning: Needs context identity across asynchronous children; checks and requested amounts are insufficient.
Next: Record guard/latch before and after in a depleted-resource single-carrier matrix, preserving item notes and regen separation.
Validation: Basic crit, AoE1/3 targets, same/fresh volley, Rapid Fire, chain, Ice Rift, ultimate, DoT, summon, tower/cannon, immunity and miss; compare actual deltas including zero.
Calculator blocking: Blocks sustain and resource scheduling.
Dependencies: None; reuse existing evidence.

Minimal evidence:
- **CONFIRMED** `restore.crit-formula-latch`: Critical heal scans equipment slots 1..3 and each item main/sub rolls. Amount is flat plus a fraction of Castle max HP. A shared attack-context latch is set before scanning, preventing repeated healing within that context. Formula: `requestedHealPerItem = flat + max(0,castle.maxHP)*percentPoints/100; permille rolls convert to percentPoints by /10`. Numeric IDs: 1050, 1066, 1084, 1104, 1137, 1170, 1203, 1236, 1511, 1544, 1577, 1610, 1643.
- **INFERRED** `restore.crit-event`: The previously unresolved guard at0x53de40 reads SummonTreasureDamageRuntime.IsSummonSource, so the enemy critical-restore path excludes summons and requires normal-attack context plus positive damage and the critical flag. The helper also checks resolver enablement, allowed restore context, current attack state, shared latch and living Castle. Complete carrier/copy edge coverage remains inferred.  Numeric IDs: 1050, 1066, 1084, 1104, 1137, 1170, 1203, 1236, 1511, 1544, 1577, 1610, 1643.
- **INFERRED** `restore.basic-mana`: The normal-attack damage path collects per-equipment recovery pieces, heals flat HP and restores flat MP plus a conditional max-MP percentage. Complete invocation frequency for AoE and copied hits is not yet verified. Formula: `pieceMp = mpFlat + (conditionalPercentEnabled ? castle.maxMP*mpPercentPoints/100 : 0)`. Numeric IDs: 781, 782, 794, 795, 807, 808, 820, 821, 835, 836, 848, 849, 861, 862, 874, 875, 887, 888, 902, 903, 915, 916, 928, 929, 941, 942, 954, 955, 969, 970, 982, 983, 995, 996, 1008, 1009, 1021, 1022, 1036, 1037, 1310, 1311, 1323, 1324, 1336, 1337, 1349, 1350, 1364, 1365, 1048, 1049, 1064, 1065, 1082, 1083, 1103, 1136, 1169, 1202, 1234, 1235, 1510, 1543, 1576, 1609, 1641, 1642, 9997, 9998.
- **CONFIRMED** `restore.shared-volley-state`: BeginWeaponAttack creates a new AttackState. When sameVolley is true, it copies forceCrit and damageMultiplier and shares the previous EquipmentRestoreState object, containing criticalHealApplied and percentManaApplied. Formula: `sameVolley => newAttack.equipmentRestore = previousAttack.equipmentRestore`. Numeric IDs: 781, 794, 807, 820, 835, 848, 861, 874, 887, 902, 915, 928, 941, 954, 969, 982, 995, 1008, 1021, 1036, 1310, 1323, 1336, 1349, 1364, 1048, 1050, 1064, 1066, 1082, 1084, 1104, 1137, 1170, 1203, 1234, 1236, 1511, 1544, 1577, 1610, 1641, 1643, 9997, 9998.
- **CONFIRMED** `restore.actual-vs-requested`: Castle recovery code distinguishes requested amounts from the resulting resource delta; capped resources cannot be counted as full requested recovery.  Numeric IDs: 781, 782, 794, 795, 807, 808, 820, 821, 835, 836, 848, 849, 861, 862, 874, 875, 887, 888, 902, 903, 915, 916, 928, 929, 941, 942, 954, 955, 969, 970, 982, 983, 995, 996, 1008, 1009, 1021, 1022, 1036, 1037, 1310, 1311, 1323, 1324, 1336, 1337, 1349, 1350, 1364, 1365, 1048, 1049, 1050, 1064, 1065, 1066, 1082, 1083, 1084, 1103, 1104, 1136, 1137, 1169, 1170, 1202, 1203, 1234, 1235, 1236, 1510, 1511, 1543, 1544, 1576, 1577, 1609, 1610, 1641, 1642, 1643, 9997, 9998.
- **CONFIRMED** `restore.live-terminal-events`: The terminal Heal and four-argument RestoreMP overloads now emit actual resource deltas to the meter, including observed zero. Unit sources use the native u: + CachedHeroId ActorKey; system regen stays separate. Nested same-resource deltas are subtracted. Formula: `actualRecovery=max(0,after-before)-nestedSameResourceRecovery`. Numeric IDs: 781, 782, 794, 795, 807, 808, 820, 821, 835, 836, 848, 849, 861, 862, 874, 875, 887, 888, 902, 903, 915, 916, 928, 929, 941, 942, 954, 955, 969, 970, 982, 983, 995, 996, 1008, 1009, 1021, 1022, 1036, 1037, 1310, 1311, 1323, 1324, 1336, 1337, 1349, 1350, 1364, 1365, 1048, 1049, 1050, 1064, 1065, 1066, 1082, 1083, 1084, 1103, 1104, 1136, 1137, 1169, 1170, 1202, 1203, 1234, 1235, 1236, 1510, 1511, 1543, 1544, 1576, 1577, 1609, 1610, 1641, 1642, 1643, 9997, 9998.

`CastleBase.RestoreMP` @`0x4dda60` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x4dda60  sub rsp, 0x58
0x4dda64  xorps xmm0, xmm0
0x4dda87  call 0x7fff94aed5d0 ; RVA 0x4dd5d0
0x4dda90  ret
0x4dda91  int3
```

`CastleBase.RestoreMP` @`0x4dd5d0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x4dd5d0  mov rax, rsp
0x4dd5d3  mov qword ptr [rax + 0x18], rsi
0x4dd5e4  cmp byte ptr [rip + 0x3e838f1], 0
0x4dd609  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dd615  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dd621  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dd62d  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dd63d  comiss xmm8, xmm7
0x4dd65e  addss xmm6, xmm10
```

`CastleBase.Heal` @`0x4dc1a0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x4dc1a0  sub rsp, 0x48
0x4dc1a4  xorps xmm0, xmm0
0x4dc1b9  call 0x7fff94aebea0 ; RVA 0x4dbea0
0x4dc1c2  ret
0x4dc1c3  int3
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR05 — Orange cooldown interactions, duplicates and support redundancy
Priority 4. High: skill/support preset ranking; exact ten-preset definitions not located.

Question: How do Radiant Combat/Time Bard, Command Aura/Hen Gen, duplicate orange skills and automatic ultimates compose?
Unknown: English/localization/group mappings; reset versus reduction/shared-CD; one/two copies and carriers; Command Aura/Hen Gen redundancy.
Why higher reasoning: Requires successful-cast, timer-write and shared-state analysis, not description arithmetic.
Next: Map numeric groups first, then timer writes and TwinStarChain/Spellwarden callers. Names remain candidates.
Validation: One/two copies and carriers; cooldown boundary, busy/failed cast and mana shortage; count actual casts/timer transitions.
Calculator blocking: Blocks orange/support loadout and ultimate scheduling.
Dependencies: HR07

Minimal evidence:
- **CONFIRMED** `gear.auto-core-icd`: Auto Core returns while nextAllowedTime>now or ultimate cast is busy; it attempts a passive ultimate cast and only after success sets nextAllowedTime=now+0.5 seconds. Formula: `successfulPassiveCast => nextAllowedTime = now+0.5`. Numeric IDs: 20000430.
- **INFERRED** `cooldown.complete-schedule`: ComputeFinalCooldownSeconds applies the ordinary floor then adds a separate duration from callee 0x845d50; HeroUnit can also pass through TwinStarChain shared cooldown. Initial CD, mana availability, cast busy state and gear overrides remain separate.  Numeric IDs: 62, 63, 64, 65, 86, 87, 754, 92, 93, 756, 97, 98, 758, 101, 102, 760, 105, 106, 762, 109, 110, 764, 113, 114, 766, 117, 118, 768, 121, 122, 770, 125, 126, 772, 129, 130, 774, 135, 136, 776, 140, 141, 778, 144, 145, 780, 148, 149, 782, 152, 153, 784, 156, 157, 786, 160, 161, 788, 164, 165, 790, 168, 169, 792, 172, 173, 794, 176, 177, 796, 180, 181, 798, 184, 185, 800, 188, 189, 802, 192, 193, 804, 196, 197, 806, 200, 201, 808, 204, 205, 810, 208, 209, 812, 212, 213, 814, 216, 217, 816, 220, 221, 818, 224, 225, 820, 228, 229, 822, 232, 233, 824, 236, 237, 826, 240, 241, 828, 244, 245, 830, 248, 249, 832, 252, 253, 834, 256, 257, 836, 260, 261, 838, 268, 269, 840, 272, 273, 842, 276, 277, 844, 280, 281, 846, 284, 285, 848, 288, 289, 850, 292, 293, 852, 397, 398, 406, 600, 601, 604, 606, 6005, 668, 669, 670, 671, 672, 673, 674, 675, 676, 677, 678, 679, 680, 681, 682, 683, 684, 685.
- **CONFIRMED** `cooldown.helper`: Ordinary reduction helper clamps cooldown reduction to a minimum 20% of base duration; negative reduction increases duration. Formula: `base<=0 ? 0 : base*max(0.2,1-reductionPoints/100)`. Numeric IDs: 62, 63, 64, 65, 86, 87, 754, 92, 93, 756, 97, 98, 758, 101, 102, 760, 105, 106, 762, 109, 110, 764, 113, 114, 766, 117, 118, 768, 121, 122, 770, 125, 126, 772, 129, 130, 774, 135, 136, 776, 140, 141, 778, 144, 145, 780, 148, 149, 782, 152, 153, 784, 156, 157, 786, 160, 161, 788, 164, 165, 790, 168, 169, 792, 172, 173, 794, 176, 177, 796, 180, 181, 798, 184, 185, 800, 188, 189, 802, 192, 193, 804, 196, 197, 806, 200, 201, 808, 204, 205, 810, 208, 209, 812, 212, 213, 814, 216, 217, 816, 220, 221, 818, 224, 225, 820, 228, 229, 822, 232, 233, 824, 236, 237, 826, 240, 241, 828, 244, 245, 830, 248, 249, 832, 252, 253, 834, 256, 257, 836, 260, 261, 838, 268, 269, 840, 272, 273, 842, 276, 277, 844, 280, 281, 846, 284, 285, 848, 288, 289, 850, 292, 293, 852, 397, 398, 406, 600, 601, 604, 606, 6005, 668, 669, 670, 671, 672, 673, 674, 675, 676, 677, 678, 679, 680, 681, 682, 683, 684, 685.
- **CONFIRMED** `cooldown.core-overload`: For an eligible defense tower carrying group 20000461, the special cooldown helper applies max(0,1-p/100) to its input cooldown. It does not divide by (1+p/100). Formula: `out = inputCooldown * max(0,1-max(0,parsedPercentPoints)/100)`. Numeric IDs: 20000461.
- **UNVERIFIED** `gear.recursion`: There is no verified universal rule that bonus hits, chains and automatic skills retrigger all equipment. Separate fired/resolved/direct/copy contexts and recursion guards exist; a call to TryProc is not activation.  Numeric IDs: 20000428, 20000416, 20000419, 20000430, 20000454.

`HeroUnit.GetUltimateCooldownSeconds` @`0x50ae90` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x50ae90  mov qword ptr [rsp + 8], rbx
0x50ae95  push rdi
0x50ae9a  cmp byte ptr [rip + 0x3e561d0], 0
0x50aead  call 0x7fff949896b0 ; RVA 0x3796b0
0x50aeb9  call 0x7fff949896b0 ; RVA 0x3796b0
0x50aec5  call 0x7fff949896b0 ; RVA 0x3796b0
0x50aed6  call 0x7fff94b37de0 ; RVA 0x527de0
0x50aee5  cmp dword ptr [rcx + 0xe4], 0
0x50aeee  call 0x7fff949899f0 ; RVA 0x3799f0
```

`HeroStatSystem.ComputeFinalCooldownSeconds` @`0x545440` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x545440  push rbx
0x545442  sub rsp, 0x50
0x545446  cmp byte ptr [rip + 0x3e1bd34], 0
0x545466  call 0x7fff949896b0 ; RVA 0x3796b0
0x545472  call 0x7fff949896b0 ; RVA 0x3796b0
0x54547e  cmp byte ptr [rbx + 0xb0], 0
0x545495  call 0x7fff94b5eea0 ; RVA 0x54eea0
0x54549d  comiss xmm6, xmm7
0x5454b6  cmp dword ptr [rcx + 0xe4], 0
```

`WeaponSkillSpecialRuntime.ApplySkillCooldownSpeedBonus` @`0x953be0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x953be0  push rbx
0x953be2  sub rsp, 0x40
0x953be6  cmp byte ptr [rip + 0x3a0f491], 0
0x953c06  call 0x7fff949896b0 ; RVA 0x3796b0
0x953c12  call 0x7fff949896b0 ; RVA 0x3796b0
0x953c1e  call 0x7fff949896b0 ; RVA 0x3796b0
0x953c3c  cmp dword ptr [rcx + 0xe4], 0
0x953c45  call 0x7fff949899f0 ; RVA 0x3799f0
0x953c4c  call 0x7fff94f752f0 ; RVA 0x9652f0
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR06 — Elemental proc/status interactions and retrigger eligibility
Priority 4. High: Lightning, Rend, Fire/Poison and automatic-proc presets.

Question: Which callbacks retrigger Thunder Mark/Spirit Link/Paralysis, Moonlit Reverie/Rend, and Fire/Poison detonation?
Unknown: Named group IDs; delayed origin; snapshots/retention/detonation/true conversion; Freeze/Chill/Paralysis refresh/immunity/break.
Why higher reasoning: Effect-specific callback graphs and guards are needed; Rapid Fire does not prove a universal rule.
Next: Build event matrix by numeric group, distinguishing eligibility, scheduling, hit and successful effect.
Validation: Single carrier/target then status pairs; below/at cap; bonus, chain and auto callbacks. Retain checks separately.
Calculator blocking: Blocks elemental proc, DoT and CC builds.
Dependencies: HR02, HR04

Minimal evidence:
- **CONFIRMED** `retrigger.rapidfire-fired`: Rapid Fire coroutine sets s_inRapidFire around the extra shot and calls the normal-attack-fired dispatcher before FireWeaponRapidFireShot. TryProcRapidFire immediately returns when s_inRapidFire is set. Other fired-dispatch effects therefore require individual checks; Rapid Fire cannot recursively start itself through that guarded call. Formula: `extraShot: set s_inRapidFire; TryOnNormalAttackFired(...); FireWeaponRapidFireShot(...); finally restore state`. Numeric IDs: 20000428.
- **UNVERIFIED** `gear.recursion`: There is no verified universal rule that bonus hits, chains and automatic skills retrigger all equipment. Separate fired/resolved/direct/copy contexts and recursion guards exist; a call to TryProc is not activation.  Numeric IDs: 20000428, 20000416, 20000419, 20000430, 20000454.
- **CONFIRMED** `status.poison-base`: Before source bonuses and with talent148 absent, Poison uses missing HP capped at half maximum HP, multiplied by0.005. Talent148 replaces this term and talent178 can add another component. Formula: `basePerStack = min(max(0,max(1,maxHP)-max(0,currentHP)),0.5*max(1,maxHP))*0.005`. Numeric IDs: 100007.
- **UNVERIFIED** `status.poison-damage`: Poison uses ComputePoisonStackDamage and source-specific bonuses; detonation has an explicit doubleBeyondBaseCap input. Exact stack-source snapshot, detonation retention and true conversion require branch verification.  Numeric IDs: 100007, 20000505, 20000515.
- **CONFIRMED** `status.rend-vulnerability`: A positive incoming hit on a target with Rend is multiplied by1.3 plus the full-stack bonus ratio. At full stacks that bonus helper returns effective cap*0.01. Formula: `hasRend ? damage*(1.3+fullStackBonusRatio) : damage`. Numeric IDs: 100008.
- **CONFIRMED** `status.paralysis-vulnerability`: Positive incoming damage is multiplied by1.3 while the target has buff100013. This runtime multiplier is fixed in the inspected helper. Formula: `hasParalysis ? damage*1.3 : damage`. Numeric IDs: 100013.
- **UNVERIFIED** `status.interactions.100005`: 寒冷: table duration=5, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.  Numeric IDs: 100005.
- **UNVERIFIED** `status.interactions.100011`: 冰冻: table duration=5, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.  Numeric IDs: 100011.
- **UNVERIFIED** `status.interactions.100013`: 麻痹: table duration=2, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.  Numeric IDs: 100013.

`ElementDebuffDamageRuntime.GetTearFullStackBonusRatio` @`0xa129c0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0xa129c0  push rsi
0xa129c2  sub rsp, 0x20
0xa129c6  cmp byte ptr [rip + 0x3950bb7], 0
0xa129d9  call 0x7fff949896b0 ; RVA 0x3796b0
0xa129e5  call 0x7fff949896b0 ; RVA 0x3796b0
0xa129f1  call 0x7fff949896b0 ; RVA 0x3796b0
0xa129fd  call 0x7fff949896b0 ; RVA 0x3796b0
0xa12a09  call 0x7fff949896b0 ; RVA 0x3796b0
0xa12a15  call 0x7fff949896b0 ; RVA 0x3796b0
```

`ElementDebuffDamageRuntime.ComputePoisonDetonateDamage` @`0xa11c00` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0xa11c00  mov qword ptr [rsp + 0x18], rbx
0xa11c05  mov qword ptr [rsp + 0x20], rdi
0xa11c10  cmp byte ptr [rip + 0x3951974], 0
0xa11c2a  call 0x7fff949896b0 ; RVA 0x3796b0
0xa11c36  call 0x7fff949896b0 ; RVA 0x3796b0
0xa11c42  call 0x7fff949896b0 ; RVA 0x3796b0
0xa11c55  cmp dword ptr [rcx + 0xe4], 0
0xa11c5e  call 0x7fff949899f0 ; RVA 0x3799f0
0xa11c70  call 0x7fff97620a60 ; RVA 0x3010a60
```

`ElementDebuffDamageRuntime.ComputePoisonStackDamage` @`0xa11d50` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0xa11d50  mov qword ptr [rsp + 0x10], rbp
0xa11d55  mov qword ptr [rsp + 0x18], rsi
0xa11d68  cmp byte ptr [rip + 0x395181d], 0
0xa11d85  call 0x7fff949896b0 ; RVA 0x3796b0
0xa11d91  call 0x7fff949896b0 ; RVA 0x3796b0
0xa11dc4  test rsi, rsi
0xa11dd8  cmp dword ptr [rcx + 0xe4], 0
0xa11de1  call 0x7fff949899f0 ; RVA 0x3799f0
0xa11de6  cmp byte ptr [rip + 0x395179d], 0
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR07 — Cadence, projectile timing and cooldown scheduling
Priority 5. High: high-speed presets and attack-versus-hit frequency.

Question: How do cycle/animation/projectile state, cancellation, frame backlog and resets produce attack and hit times?
Unknown: First hit; event budget/catch-up; class-specific speed applicability; Time Bard reset/pending cast; projectile delay.
Why higher reasoning: State-machine reconstruction is necessary; reciprocal APS alone is insufficient.
Next: Read CombatAttackCadence.Advance and callers, then align fired/resolved/hit clocks. Reuse projectile/frame artifacts.
Validation: Low/high/capped speed, penalties, cap exemption20000504, pauses/backlog, target death and busy casts.
Calculator blocking: Blocks time-based DPS scheduling.
Dependencies: None; reuse existing evidence.

Minimal evidence:
- **CONFIRMED** `cadence.attack-interval`: For positive runtime base APS, attack speed point sources add; multiplier floors at 0.05. The resulting APS is limited by the weapon speed cap. Blocking gear discards positive contributions source by source while retaining penalties. Formula: `attackCD = 1/min(normalAttackSpeedLimit, runtimeBaseAPS * max(0.05,1+applicableSpeedPoints/100))`. Numeric IDs: 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1027, 1028, 1029, 1030, 1031, 1032, 1033, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 3001, 3002, 3003, 3004, 3005, 4001, 4002, 4003, 4004, 4005, 4006, 4007, 4008, 4009, 4010, 4011, 4012, 4013, 4014, 4015, 4016, 6001, 6002, 6003, 6004, 0.
- **CONFIRMED** `cadence.speed-limit`: Ordinary normal-attack speed limit is 10 attacks/s. Group 20000504 returns positive infinity from the cap helper. Formula: `limit = hasSkillGroup(20000504) ? Infinity : 10`. Numeric IDs: 20000504.
- **UNVERIFIED** `cadence.scheduler`: CombatAttackCadence.Advance maintains cycle/event state, cancellation, next-start timing and an event budget. One interval is not sufficient to predict exact first-hit or backlog catch-up timing.  Numeric IDs: 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1027, 1028, 1029, 1030, 1031, 1032, 1033, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 3001, 3002, 3003, 3004, 3005, 4001, 4002, 4003, 4004, 4005, 4006, 4007, 4008, 4009, 4010, 4011, 4012, 4013, 4014, 4015, 4016, 6001, 6002, 6003, 6004, 0.
- **INFERRED** `cooldown.complete-schedule`: ComputeFinalCooldownSeconds applies the ordinary floor then adds a separate duration from callee 0x845d50; HeroUnit can also pass through TwinStarChain shared cooldown. Initial CD, mana availability, cast busy state and gear overrides remain separate.  Numeric IDs: 62, 63, 64, 65, 86, 87, 754, 92, 93, 756, 97, 98, 758, 101, 102, 760, 105, 106, 762, 109, 110, 764, 113, 114, 766, 117, 118, 768, 121, 122, 770, 125, 126, 772, 129, 130, 774, 135, 136, 776, 140, 141, 778, 144, 145, 780, 148, 149, 782, 152, 153, 784, 156, 157, 786, 160, 161, 788, 164, 165, 790, 168, 169, 792, 172, 173, 794, 176, 177, 796, 180, 181, 798, 184, 185, 800, 188, 189, 802, 192, 193, 804, 196, 197, 806, 200, 201, 808, 204, 205, 810, 208, 209, 812, 212, 213, 814, 216, 217, 816, 220, 221, 818, 224, 225, 820, 228, 229, 822, 232, 233, 824, 236, 237, 826, 240, 241, 828, 244, 245, 830, 248, 249, 832, 252, 253, 834, 256, 257, 836, 260, 261, 838, 268, 269, 840, 272, 273, 842, 276, 277, 844, 280, 281, 846, 284, 285, 848, 288, 289, 850, 292, 293, 852, 397, 398, 406, 600, 601, 604, 606, 6005, 668, 669, 670, 671, 672, 673, 674, 675, 676, 677, 678, 679, 680, 681, 682, 683, 684, 685.

`HeroUnit.GetUltimateCooldownSeconds` @`0x50ae90` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x50ae90  mov qword ptr [rsp + 8], rbx
0x50ae95  push rdi
0x50ae9a  cmp byte ptr [rip + 0x3e561d0], 0
0x50aead  call 0x7fff949896b0 ; RVA 0x3796b0
0x50aeb9  call 0x7fff949896b0 ; RVA 0x3796b0
0x50aec5  call 0x7fff949896b0 ; RVA 0x3796b0
0x50aed6  call 0x7fff94b37de0 ; RVA 0x527de0
0x50aee5  cmp dword ptr [rcx + 0xe4], 0
0x50aeee  call 0x7fff949899f0 ; RVA 0x3799f0
```

`HeroStatSystem.ComputeFinalCooldownSeconds` @`0x545440` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x545440  push rbx
0x545442  sub rsp, 0x50
0x545446  cmp byte ptr [rip + 0x3e1bd34], 0
0x545466  call 0x7fff949896b0 ; RVA 0x3796b0
0x545472  call 0x7fff949896b0 ; RVA 0x3796b0
0x54547e  cmp byte ptr [rbx + 0xb0], 0
0x545495  call 0x7fff94b5eea0 ; RVA 0x54eea0
0x54549d  comiss xmm6, xmm7
0x5454b6  cmp dword ptr [rcx + 0xe4], 0
```

`WeaponSkillSpecialRuntime.GetNormalAttackSpeedLimit` @`0x95b3f0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x95b3f0  push rbx
0x95b3f2  sub rsp, 0x20
0x95b3f6  cmp byte ptr [rip + 0x3a07c6f], 0
0x95b409  call 0x7fff949896b0 ; RVA 0x3796b0
0x95b41c  cmp dword ptr [rcx + 0xe4], 0
0x95b425  call 0x7fff949899f0 ; RVA 0x3799f0
0x95b42a  cmp byte ptr [rip + 0x3a07c3a], 0
0x95b43a  call 0x7fff949896b0 ; RVA 0x3796b0
0x95b44d  cmp dword ptr [rcx + 0xe4], 0
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR08 — Summon limits, inheritance, lifetime, Archangel and stacking
Priority 6. High: summon presets and ownership accuracy.

Question: How do Summon Frenzy/Advanced Summoning combine with count/replacement, lifetime, inherited owner stats and Archangel?
Unknown: Named numeric groups; effective level; count caps/replacement; lifetime override composition; gear snapshots; eligible flags/routes.
Why higher reasoning: Needs spawn/despawn state plus owner context across damage bridges.
Next: Trace setup/count/lifetime callers and two-owner identical-summon paths. Never derive owner from summon type.
Validation: One/two copies and carriers; expiration/replacement; post-spawn gear change; Archangel range/expiry; source damage/crit/restoration.
Calculator blocking: Blocks summon simulator and summon preset ranking.
Dependencies: HR04

Minimal evidence:
- **CONFIRMED** `summon.growth`: Summon base HP/attack grow linearly from clamped base/increase values and max(1,level)-1; these are base calculations before other bonuses. Formula: `HP=max(1,max(0,baseHp)+max(0,increaseHp)*(max(1,level)-1)); ATK=max(0,max(0,baseATK)+max(0,increaseATK)*(max(1,level)-1))`. Numeric IDs: 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
- **CONFIRMED** `summon.timer`: Summon timer progress scales delta with a speed multiplier floored at 0.01. This differs from the hero interval floor. Formula: `max(0,deltaSeconds)*max(0.01,1+attackSpeedPoints/100)`. Numeric IDs: 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
- **CONFIRMED** `summon.crit`: Summon critical helper clamps crit multiplier at 1 and multiplies a separate execute-bonus term. Formula: `max(0,damage)*max(1,criticalMultiplier)*max(0,1+executeBonusPoints/100)`. Numeric IDs: 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
- **INFERRED** `summon.owner`: Summon paths take an explicit HeroUnit owner and establish a summon source scope. Root DPS ownership should follow those arguments, not infer from summon ID. Lethal ownership and reward ownership remain distinct.  Numeric IDs: 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
- **INFERRED** `summon.count-lifetime`: Global summon-count helper sums contributions. Lifetime can come from skill-specific parsing and gear, not just SummonerConfig.AliveTime. Effective simultaneous count/replacement rules and level-source choice remain unresolved.  Numeric IDs: 20000486, 20000514, 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
- **CONFIRMED** `summon.archangel`: Archangel summon multiplier iterates active flag states, checks flag validity, expiration and horizontal distance, sums eligible flag damage bonuses, then returns 1 plus nonnegative summed percentage. Formula: `1+max(0,sum(eligibleFlagBonusPercent))/100`. Numeric IDs: 3005.

`SummonerStatResolver.ComputeMaxHp` @`0x5d5ff0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x5d5ff0  test rcx, rcx
0x5d5ff3  je 0x7fff94be603b ; RVA 0x5d603b
0x5d600a  cmp edx, eax
0x5d6014  maxss xmm3, xmm0
0x5d6022  maxss xmm2, xmm1
0x5d6026  mulss xmm3, xmm0
0x5d6032  addss xmm3, xmm2
0x5d6036  maxss xmm0, xmm3
0x5d6043  ret
```

`SummonerStatResolver.ComputeAtk` @`0x5d5fa0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x5d5fa0  test rcx, rcx
0x5d5fa3  je 0x7fff94be5fe9 ; RVA 0x5d5fe9
0x5d5fb7  cmp edx, eax
0x5d5fc7  maxss xmm4, xmm0
0x5d5fd5  maxss xmm3, xmm2
0x5d5fd9  mulss xmm4, xmm1
0x5d5fdd  addss xmm4, xmm3
0x5d5fe1  maxss xmm5, xmm4
0x5d5fec  ret
```

`SummonTreasureDamageRuntime.ComputeAttackTimerProgress` @`0x5d0b20` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x5d0b20  movaps xmm2, xmm0
0x5d0b23  divss xmm1, dword ptr [rip + 0x2e461b1]
0x5d0b33  addss xmm1, dword ptr [rip + 0x2e46095]
0x5d0b3b  maxss xmm0, xmm1
0x5d0b42  maxss xmm1, xmm2
0x5d0b46  mulss xmm0, xmm1
0x5d0b4a  ret
0x5d0b4b  int3
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR09 — Rift living-boss diamonds and non-lethal farming
Priority 7. High for farming; no safe damage threshold is verified.

Question: Which mode/boss IDs govern Fallen Angel/Pirate King/Prime Demon, rewards, termination and efficiency beyond60s?
Unknown: Localized mode IDs; damage/time/attack/victory award trigger; Mirror/Solar/Photosynthesis201302; execution20000409 versus20000422.
Why higher reasoning: Must separate award mutations from visual tips and victory-only routes; community strategy is not proof.
Next: Trace item2 mutations/reasons in actual mode, boss lifetime/victory/elapsed branches. Do not assume all Rift equals Otherverse.
Validation: Same boss/duration: zero/minimal damage, Mirror/Solar/Photosynthesis on/off, one/two copies; award reasons, attacks, time, HP and termination.
Calculator blocking: Blocks verified farming optimization.
Dependencies: HR01, HR02, HR04

Minimal evidence:
- **UNVERIFIED** `rift.nonlethal-diamonds`: No non-lethal diamond award rule has been verified. The discovered Otherverse victory diamond paths are victory-specific and do not prove reward-on-hit. Photosynthesis skill201302 is a separate candidate. Rift naming must be matched to an actual mode ID before applying Otherverse rules.  Numeric IDs: 2, 201302, 9012, 9013, 9015, 9016, 9014, 9018, 9017, 9017, 9017, 9021, 9022, 9023, 9024, 9025, 9026.
- **CONFIRMED** `rift.resistance-clamp`: GetEffectiveElementResist01 clamps the final result to [0,1] when _hasOtherverseFinalResistance is set. Outside that branch it applies only a lower clamp. Formula: `hasOtherverseFinalResistance ? clamp(resolvedResist,0,1) : max(0,resolvedResist)`. Numeric IDs: 9012, 9013, 9015, 9016, 9014, 9018, 9017, 9017, 9017, 9021, 9022, 9023, 9024, 9025, 9026.
- **UNVERIFIED** `rift.execute-id-conflict`: GetExecutionBossMaxHpRatio reads group20000409 and otherwise falls back to0.01, while the visible execution item is group20000422 with a different parameter. The name alone cannot establish this helper governs that item.  Numeric IDs: 20000409, 20000422.

`WeaponSkillSpecialRuntime.GetExecutionBossMaxHpRatio` @`0x9592c0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x9592c0  sub rsp, 0x38
0x9592c4  cmp byte ptr [rip + 0x3a09e37], 0
0x9592d9  call 0x7fff949896b0 ; RVA 0x3796b0
0x9592f7  cmp dword ptr [rcx + 0xe4], 0
0x959300  call 0x7fff949899f0 ; RVA 0x3799f0
0x959312  call 0x7fff94fba110 ; RVA 0x9aa110
0x959317  test rax, rax
0x959334  cmp dword ptr [rcx + 0xe4], 0
0x959344  call 0x7fff949899f0 ; RVA 0x3799f0
```

`SimpleEnemy.GetEffectiveElementResist01` @`0x579c40` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x579c40  mov qword ptr [rsp + 0x10], rbx
0x579c45  mov qword ptr [rsp + 0x18], rsi
0x579c55  cmp byte ptr [rip + 0x3de76bc], 0
0x579c74  call 0x7fff949896b0 ; RVA 0x3796b0
0x579c80  call 0x7fff949896b0 ; RVA 0x3796b0
0x579c8c  call 0x7fff949896b0 ; RVA 0x3796b0
0x579c98  call 0x7fff949896b0 ; RVA 0x3796b0
0x579ca4  call 0x7fff949896b0 ; RVA 0x3796b0
0x579cb0  call 0x7fff949896b0 ; RVA 0x3796b0
```

`WaveSpawner.OnOtherverseBossDead` @`0x5f0fc0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x5f0fc0  push rbx
0x5f0fc2  sub rsp, 0x20
0x5f0fc6  cmp byte ptr [rip + 0x3d7060d], 0
0x5f0fd9  call 0x7fff949896b0 ; RVA 0x3796b0
0x5f0fe5  cmp byte ptr [rbx + 0x44], 0
0x5f0fef  cmp byte ptr [rbx + 0x239], 0
0x5f100a  cmp dword ptr [rcx + 0xe4], 0
0x5f1013  call 0x7fff949899f0 ; RVA 0x3799f0
0x5f1018  cmp byte ptr [rip + 0x3d70090], 0
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

## HR10 — Telemetry ownership, completeness and comparison boundaries
Priority 8. Cross-cutting: all measured comparisons.

Question: Which delayed orange, summon and DoT damage is unattributed, misclassified, duplicated or omitted?
Unknown: Delayed origin linkage; conflicting owners; crit edge coverage after low-byte ABI fix; synchronized encounters and matching-cell coverage.
Why higher reasoning: Conflicting valid contexts must stay unknown; forcing ownership conceals errors.
Next: Audit hooks and fixtures; add source-specific parent IDs, preserve unknown buckets and conservation.
Validation: Total HP loss equals disjoint buckets; nested/lifetime cases; two identical summons with different owners; delayed proc/DoT owner cases.
Calculator blocking: Blocks trustworthy complete encounter comparisons.
Dependencies: HR02, HR06, HR08

Minimal evidence:
- **INFERRED** `summon.owner`: Summon paths take an explicit HeroUnit owner and establish a summon source scope. Root DPS ownership should follow those arguments, not infer from summon ID. Lethal ownership and reward ownership remain distinct.  Numeric IDs: 7001, 7002, 7013, 7003, 7004, 7005, 7006, 7007, 7008, 7009, 7010, 7011, 7012.
- **CONFIRMED** `restore.live-terminal-events`: The terminal Heal and four-argument RestoreMP overloads now emit actual resource deltas to the meter, including observed zero. Unit sources use the native u: + CachedHeroId ActorKey; system regen stays separate. Nested same-resource deltas are subtracted. Formula: `actualRecovery=max(0,after-before)-nestedSameResourceRecovery`. Numeric IDs: 781, 782, 794, 795, 807, 808, 820, 821, 835, 836, 848, 849, 861, 862, 874, 875, 887, 888, 902, 903, 915, 916, 928, 929, 941, 942, 954, 955, 969, 970, 982, 983, 995, 996, 1008, 1009, 1021, 1022, 1036, 1037, 1310, 1311, 1323, 1324, 1336, 1337, 1349, 1350, 1364, 1365, 1048, 1049, 1050, 1064, 1065, 1066, 1082, 1083, 1084, 1103, 1104, 1136, 1137, 1169, 1170, 1202, 1203, 1234, 1235, 1236, 1510, 1511, 1543, 1544, 1576, 1577, 1609, 1610, 1641, 1642, 1643, 9997, 9998.
- **UNVERIFIED** `gear.recursion`: There is no verified universal rule that bonus hits, chains and automatic skills retrigger all equipment. Separate fired/resolved/direct/copy contexts and recursion guards exist; a call to TryProc is not activation.  Numeric IDs: 20000428, 20000416, 20000419, 20000430, 20000454.

`SummonTreasureDamageRuntime.ResolveHitDamage` @`0x5d0ea0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x5d0ea0  mov rax, rsp
0x5d0ea3  mov qword ptr [rax + 0x18], rsi
0x5d0eaf  cmp byte ptr [rip + 0x3d9066d], 0
0x5d0ed8  call 0x7fff949896b0 ; RVA 0x3796b0
0x5d0ee4  call 0x7fff949896b0 ; RVA 0x3796b0
0x5d0ef0  call 0x7fff949896b0 ; RVA 0x3796b0
0x5d0f11  call 0x7fff94be0670 ; RVA 0x5d0670
0x5d0f16  cmp byte ptr [rsp + 0xb0], 0
0x5d0f4b  call 0x7fff94f582c0 ; RVA 0x9482c0
```

`CastleBase.RestoreMP` @`0x4dd5d0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x4dd5d0  mov rax, rsp
0x4dd5d3  mov qword ptr [rax + 0x18], rsi
0x4dd5e4  cmp byte ptr [rip + 0x3e838f1], 0
0x4dd609  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dd615  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dd621  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dd62d  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dd63d  comiss xmm8, xmm7
0x4dd65e  addss xmm6, xmm10
```

`CastleBase.Heal` @`0x4dbea0` — full method: research/native-functions.json; callers/callees: research/checkpoint-native-index.json.
```asm
0x4dbea0  mov qword ptr [rsp + 8], rbx
0x4dbea5  push rdi
0x4dbead  cmp byte ptr [rip + 0x3e85029], 0
0x4dbed3  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dbedf  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dbeeb  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dbef7  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dbf03  call 0x7fff949896b0 ; RVA 0x3796b0
0x4dbf14  comiss xmm7, dword ptr [rbx + 0x60]
```

Full task package with additional code references, exact claim ranges, conflicts and resolving tests: MECHANICS_EVIDENCE.json → higherReasoningQueue. Test results: research/validation.json, scalar-validation.json, restoration-event-validation.json, restoration-delivery-validation.json and commit-pair-validation.json.

