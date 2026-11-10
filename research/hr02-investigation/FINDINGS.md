# HR02 offline findings

The archived comparison is reproduced, and the incomplete terminal model is explained at the native control-flow level. **The exact branch responsible for each residual remains unverified.** No correction multiplier is justified. The missing branch/state telemetry prevents a complete PreparedHit-to-HP prediction from this capture.

All work is confined to `research/hr02-investigation/`. No game attachment, hooks, captures, gameplay changes, HR01 edits, shared checkpoint writes, database changes or production edits were performed. No subagents or model changes were used. No commit was made: no assigned Git branch/worktree was supplied.

## Confirmed results

Every original payload and raw line locator was checked: **12,103 pairs, 9,958 matches, 2,145 failures, plus 1,865 unpaired positive-damage events**. The mismatch file exactly equals the failed subset. All eight groups, including their matches, remain in `partitions.json`; every event remains in the source package and the investigation audit files. Earlier analyses were not merged.

| Recorded source / element | Pairs | Matches | Failures | Near-double failures |
|---|---:|---:|---:|---:|
| unknown / Ice | 2,732 | 2,051 | 681 | 680 |
| unknown / Fire | 5,634 | 5,153 | 481 | 479 |
| normal / Fire | 433 | 4 | 429 | 0 |
| normal / Lightning | 697 | 488 | 209 | 33 |
| normal / Ice | 1,105 | 927 | 178 | 171 |
| normal / Poison | 403 | 301 | 102 | 102 |
| direct / Ice | 425 | 387 | 38 | 38 |
| normal / Physical | 674 | 647 | 27 | 25 |

The native path contains omitted stages. `SimpleEnemy.ProcessIncomingDamageHit` **0x583950**, instructions **174–397 / 0x583cba–0x584093**, conditionally applies equipment damage, a weapon `HitEffects` field, late crit, Lightning Link and Falcon Eye before calling the resolver. Instructions **474–582 / 0x5841dc–0x5843bc** include buff transformations, boss limits and the float32 HP write.

`SimpleEnemy.ResolveIncomingDamageAmount` **0x588330**, instructions **29–96 / 0x5883c5–0x5884ff**, has a positive-damage flying-type branch for `monsterTypeCode` **4/5/6**, suppressed for damage transfer. Its factor comes from `AttributeValueManager.GetFlyingDamagePercent` **0xb4ef00**. Instructions **185–205 / 0x588696–0x5886e0** then run incoming vulnerability, Death Gaze, the positive-only clamp and frozen damage. `ApplyIncomingDamagePipeline` **0x56e020** is a separate route with the latter sequence; it must not be counted again after the resolver.

`PassiveSkillDispatcher.ModifyIncomingDamage` **0x8fe590** includes Tear, Paralysis and Missile Mark. It does **not** include Death Gaze. Its final `WeaponSkillSpecialRuntime.ModifyIncomingDamage` **0x95f5b0–0x95f5b3** is identity in this build. The debug resolver **0x5b38e0** preserves the same tail order; its second Death Gaze evaluation is for diagnostics, not another sequential damage multiplier.

Exact original JSON line ranges for every cited instruction are in `evidence-ledger.json`, `claim-native-ranges.json` and the annotated `.asm.txt` files. These are archived, bounded native instructions, not observations of which branch each hit took.

## Near-double residuals

**Confirmed:** all **1,528** near-double failures belong to **44 of 276** enemy lifetimes. None of those 44 has an uncapped baseline match. Elsewhere, **9,806 uncapped matches** remain. Nineteen near-double failures already include the recorded frozen factor of `1.2000000476837158`.

**Inferred:** this lifetime-stable pattern prioritizes a target-dependent branch such as the flying-type bonus. It does not establish the targets' types or the flying percentage. The residual-selected cohort is descriptive and must never become model eligibility.

Death Gaze is also conditional, not a universal double. At **0x97adc9–0x97ae06** it compares target instance ID to a stored mark, resolves a bonus for group **30000003**, then applies `1 + positivePercentPoints/100`. The `100` loaded at **0x97addb** is a fallback argument to **0x94ee00**. Actual extracted config is **OtherSkillConfig row 78**, `EffectType=千分比`, `EffectParam=500` (`research/config/data-385.txt`, row starts at line **3369**); the previously loaded dictionary agrees. Treasure row **3** references skill group **30000003**. The helper's conversion and per-hit return were not captured. Treating the fallback as the capture's bonus is unsupported.

Example raw events: **1794270232302:580/581/582** give prepared `102773.8359375`, baseline `133605.9818181116`, actual `267208`. **585/586/587** show another target in the same enclosing scope. Retained match **600/601/602** has actual `245836` versus baseline `245835.03825143093`. All event suffixes here are exact one-based lines in the pinned raw NDJSON named below.

## Recorded normal/Fire

**Confirmed:** the four matches (**21767, 29001, 60345, 106021**) are all baseline HP-capped. Of the 429 failures, **428 are uncapped**, with descriptive actual/baseline ratios **1.19998129–1.20001892**. The remaining failure **98506** removes all `1810904.75` entry HP and is censored by actual HP, although the baseline did not reach the cap.

All **433** PreparedHit amounts exactly equal the recorded parent projectile outgoing amount. More decisively, for all **428** uncapped failures, parent entry HP minus first same-target child entry HP equals the emitted parent exclusive damage **exactly**. Example: raw **1763** has HP `22102880`; same-target child input **1788** has HP `21786480`; difference `316400` equals parent damage **1803**. Child damage **1789** is separately `577246`. The residual already exists before that child; adding child damage cannot explain it.

**Contradicted:** simply adding the missing frozen helper as the explanation. Twenty-five Fire failures already have its recorded factor of `1.2000000476837158`.

**Inferred candidate:** Fire Mark, **OtherSkillConfig row 216 / GroupId 20000502**, has raw per-mille parameter **200** and configuration text describing a Fire bonus plus explosion. The native direct-hit path calls `PrepareWeaponDirectHit` **0x8ffc60** at **0x583e01** and multiplies the returned structure's first float at **0x583e1f**. This is consistent with the trace but does not prove row 216 ran. Its implementation body, mark state, eligibility and returned field were not recorded. Config text is not proof of native behavior or equipped ownership.

The null prepared element is not evidence of a shifted ABI. Unboxed offsets agree with metadata and native reads. The projectile path explicitly supplies null source/label/element and false normal/equipment fields to `PreparedHit..ctor` **0xce7b00** at **0x5416b5**, after `BeginNormalAttack` **0xce2830** at **0x541564**. Intentional context inheritance is **Inferred**; full scope merge/restoration semantics at **0xce8bd0** remain **Unverified**. Keep prepared and resolved context separate.

## Remaining unknowns and integration boundary

The other **188 failures** remain explicit: normal Lightning 176, normal Ice 7, unknown Ice 1, unknown Fire 2, normal Physical 2. Lightning Link config row **44 / GroupId 20000457**, parameter **350** per-mille, and call **0x583fcf** provide another candidate, not a retrospective assignment. Late crit and HP caps also require actual branch inputs.

All **1,865 unpaired events** lack PreparedHit; **21** also lack a prior legacy-key hit input and precede raw line 50. The remaining **1,844** have input candidates, not proven unique native-operation pairs. The earliest 22 unpaired events plausibly overlap observer installation; later cases require route IDs, not fabricated PreparedHits.

**Contradicted:** universal 2× correction. **Unverified:** per-hit flying/mark/equipment/crit state, immediate callers, full context restoration, and complete source ownership. All 12,103 immediate Commit return addresses are still unknown. Static return **0x54174e** is a candidate callsite, not a recorded address.

The proposed patch adds only a research diagnostic module and tests. It requires explicit observed branch inputs, preserves nulls and all outcomes, rejects missing inputs, and keeps `optimizerEligible=false`. Its resolver-tail inputs are native amounts; passing these tests is **not independent DPS validation**. A production correction patch would be premature.

See `TELEMETRY_AND_VALIDATION.md` and `telemetry-contract.json` for the stopped live branch, exact signals and acceptance gates. See `evidence-ledger.json` for 19 classified findings with trigger conditions, compatibility requirements and conflicts. No wiki or earlier AI conclusion is used as proof.

Raw source: `research/combat-probe-2026-11-10T00-23-51-476Z.ndjson`, SHA-256 `861203eb89a18dfafed9198bd7ec5b5708e0da24b0c3f41721d5e386f219dee4`. Build and config hashes are recorded in `input-manifest.json`.
