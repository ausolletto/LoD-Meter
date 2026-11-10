# Mechanics verification — installed build and live follow-up

The database now contains **54 findings: 37 confirmed narrow claims, 6 inferred, 11 unverified**, plus 98 equipment-linked skill records whose unresolved fields remain null. Numeric game IDs, formulas/conditions, exact native functions and instruction ranges, conflicts and resolving experiments are in `mechanics-database.json`. “Confirmed” applies only to each entry's stated scope.

The supported scalar calculation agrees with held-out native outputs. **Complete equipped-team simulator versus meter agreement is not established.** The remaining discrepancy is recorded rather than absorbed into a fitted multiplier.

## New damage-order evidence and integration

`HeroStatSystem.ComputeHeroSkillDamageForPurpose` supplies the inspected path (RVA `0x548f4f`–`0x54b2fb` in the bounded instruction evidence). The implemented profile supports Fire, Lightning and Poison with explicit effective stats and every applicable conditional percentage:

```
A = attackFlat * max(0, 1 + attackPoints/100)
B = A * max(0, 1 + damagePoints/100)
      * max(0, 1 + elementPoints/100) * coefficient * normalRate
R = 1 - elementalResistance
p = max(0, handbookPenetration)
Q = B * (p > 0 ? 1 : max(0,R))
      * (critical ? criticalMultiplier : 1)
      * product(max(0,1 + eachApplicableConditionalPercent/100))
D = 1000 / (1000 + max(0,defense))
I = max(0, Q * (p > 0 ? max(0,R) : 1) * independentPoints/100
           + independentFlat)
final = max(0, Q * (p > 0 ? max(0,D*R+p) : D) + I)
```

Zero penetration applies elemental resistance earlier; positive penetration defers it to the combined mitigation and independent branches. Independent damage is added after ordinary defense mitigation, but its percentage component still contains elemental resistance. It must not be treated as a universal resistance-free final multiplier.

StormCloud Pearl, critical-only Shock, execution, Burning Power and global/support modifiers have distinct conditions in the inspected code. The profile consumes their **already resolved, applicable percentage inputs**; it does not derive them from descriptions, equipment or damage observations. Physical and Ice have additional direct conditional paths and are rejected by this profile.

`combat-mechanics.mjs` implements these stages. `mechanics.mjs` permits `damage.scalar-profile` only for matching build hashes. `simulator.mjs` now accepts an optional per-skill `scalarProfile`, branches critical/noncritical damage and weights the results by supplied crit rate. Legacy combined-multiplier scenarios remain explicitly identified in output as assumptions. This integration predicts scalar outgoing damage; it does not yet schedule equipment, resource recovery or statuses.

Live fixture construction used every supported-element snapshot in the designated capture, without filtering by prediction error. Only effective upstream stats, modifier percentages and target inputs enter the calculation; native `finalDamage` is held out. See `research/scalar-validation.json` and `samples/live-scalar-fixtures.json`:

| Element | Snapshots | Matched within 0.002% | Maximum relative error |
|---|---:|---:|---:|
| Poison | 59 | 59 | 8.76e-8 |
| Fire | 149 | 149 | 1.11e-7 |
| Lightning | 1,107 | 1,107 | 2.02e-7 |

Coverage is limited: 763 critical and 552 noncritical snapshots; all 1,315 have positive penetration and zero independent damage. Zero penetration and nonzero independent components have native instruction evidence and transcription examples, **not live coverage in this fixture**. Physical (1,225) and Ice (1,105) rows were excluded by the declared unsupported-element rule. Earlier failed models and mismatch examples remain in `research/damage-stage-comparison.json` and `research/verified-damage-stages.json`.

## Restoration events and proc retriggers

- Critical recovery's enemy-hit caller requires positive damage, a critical flag and normal-attack context; the previously unnamed guard at `0x53de40` reads `SummonTreasureDamageRuntime.IsSummonSource`, excluding summons on that route. The resolver additionally requires an enabled/allowed restore context, current attack state, unused latch and living Castle. Complete copied-hit/carrier eligibility remains **inferred**.
- `WeaponSkillSpecialRuntime.BeginWeaponAttack` (`0x9540b0`) creates a new AttackState. With `sameVolley=true`, it shares the prior EquipmentRestoreState object containing critical-heal and percentage-Mana latches. This sharing is confirmed in native code; the sampled battle did not show multiple attack objects sharing a restore object. Flat recovery must be tested separately.
- Rapid Fire group **20000428** runs the normal-attack-fired dispatcher before its extra shot while `s_inRapidFire` is set. Its own proc check returns under that guard. This confirms a specific retrigger/recursion rule, not universal equipment eligibility. Successful Rapid Fire activation was not isolated in the sampled roster.
- Rend buff **100008** multiplies positive incoming damage by `1.3 + fullStackBonusRatio`; the full-stack helper returns effectiveCap×0.01 at cap. Paralysis **100013** multiplies positive incoming damage by1.3. Incoming dispatch composes Rend, Paralysis and the physical missile-mark path; Death Gaze and frozen-target modification follow on additional paths. These are separate from the scalar profile above.

The collector now hooks only terminal `CastleBase.Heal(Single,CastleRestoreSource)` (`0x4dbea0`) and `RestoreMP(Single,String,CastleRestoreSource,Boolean)` (`0x4dd5d0`). It records actual before/after HP or MP deltas, subtracts nested same-resource deltas and preserves observed zero. Native `CastleRestoreSource.ForHero` uses `u:` + CachedHeroId; system sources stay separate. Unrecognized layouts fail closed. The critical flag decoder now reads only the Boolean's low byte.

A 10-second active-battle capture produced 854 restoration events:

- 771 MP calls, including 604 positive deltas and 167 zeros: total **419,664.0390625 MP**.
- 83 HP calls, all zero while HP was full: total **0 HP**. Positive in-battle healing is still untested in this sample.
- Crit recovery calls carry item-source notes for **20000412** and **20000441**. MP notes identify **20000445**, **20000442**, and separate Castle regeneration. These observed source notes establish routing in this roster, not every item's stacking formula.

There were 2,502 crit-recovery resolver checks but only 76 item-tagged terminal HP calls; **checks are not activations or positive recovery**. See `research/restoration-event-validation.json` for callbacks, ancestry, counts, source keys and examples. The same traces show no Ice Rift or suppression-wrapper calls; their absence is not proof of eligibility rules.

All 854 restoration events, capabilities and a bounded damage/proc/death subset were sent through the real authenticated HTTP ingestion and journal replay. All totals were identical, with zero lost events. See `research/restoration-delivery-validation.json` and the versioned `samples/live-restoration-events.json` fixture. An additional isolated production-agent smoke capture attached both terminal hooks without errors and delivered all21 events unchanged; the game was idle then, so it does not add combat coverage. The existing viewer was not restarted.

## Remaining disagreement and resolving tests

The terminal PreparedHit-to-HP comparison paired12,103 recorded calls and matched9,958 under the preliminary incoming/frozen model. **2,145 did not match.** This is conditional on already computed native PreparedHit damage and is not independent DPS prediction. Retained failures include Ice hits approximately doubled and unclassified-source hits with larger differences. The analysis does not multiply predictions by measured correction ratios. See `research/commit-pair-validation.json`.

Next resolving experiments, in priority order:

1. Hook the final resolved incoming amount and Death Gaze/mark branch with a unique hit ID; pair it with the same enemy lifetime and actual HP loss. Record target vulnerability state, nested damage, overkill and prepared flags. This will separate additional target multipliers from pairing errors.
2. Isolate one Physical/Ice carrier and fixed target. Trace direct by-reference conditional additions as well as ApplyMulPercent. Vary one modifier at a time. Extend the calculator only after held-out final damage matches for all retained rows in that profile.
3. With Castle HP depleted, compare one crit basic hit, multi-target AoE, a fresh volley, same-volley child, Rapid Fire, chain, Ice Rift, ultimate, DoT and summon. Capture guard/latch identities before and after and actual terminal resource deltas. Repeat with MP depleted and passive regen identified separately; misses and immunity must be explicit trials.
4. Trace delayed children with originating attack IDs. Count fired/resolved callbacks, eligibility checks, successful scheduling and terminal effects separately. Test one/two copies and two carriers for each item; no universal proc-retrigger assumption is allowed.
5. Add verified cadence, availability, target HP caps, costs and cooldown eligibility to an encounter-synchronized simulator. Only then compare complete cells by owner, source, element and encounter. Current legacy schedules are supplied assumptions.

Summon count/lifetime overrides, Archangel coverage, status tick ownership/conversion, boss exceptions and living-boss diamond awards remain outstanding as itemized in the database. No safe non-lethal farming threshold or reward-on-hit formula is asserted.

## Build, baseline evidence and reproducibility

- GameAssembly SHA-256: `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`.
- Metadata SHA-256: `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`.
- 54 extracted configuration tables; 996 loaded skill rows match the sampled packaged fields. Main combat tables came from `data.unity3d`, alongside inspected StreamingAssets/Addressables.
- 549 method/signature records and59,887 decoded instructions checked against on-disk PE bytes: zero mismatches. Seven stateless native helpers have31 numeric sample cases.
- Existing research and offline wiki were audited, not assumed authoritative. Ten skill rows differ in compared fields; for example100601 has loaded CD45,000ms versus wiki30,000ms, and20000512 has loaded parameter20,000 versus200,000. Full locations/hashes are in `research/archive-audit.json`.
- Live probes were bounded observational captures under the existing battle/roster. No equipment, save, resources or targeting values were changed. They are not randomized one-variable gear experiments. Research-only stack-offset hooks are byte-checked and stay outside the production collector.

Rebuild: `node research/build-mechanics.mjs`. Offline tests: `npm test`. Native byte validation: `node research/validate-native-bytes.mjs`. Fixture regeneration: `node research/build-scalar-fixtures.mjs` and `node research/analyze-restoration-events.mjs` (require retained local raw captures). Live probe: `node research/combat-probe.mjs 10` (requires running game and Frida access). Production smoke: `node research/production-check.mjs`. Delivery replay: `node research/validate-restoration-delivery.mjs`.

See `research/validation.json` for the final test count and artifact hashes. Raw research captures remain local; compact fixtures and both matching and failing evidence summaries are retained separately.
