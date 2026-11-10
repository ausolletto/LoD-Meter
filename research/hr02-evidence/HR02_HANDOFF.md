# HR02 evidence package — existing damage mismatches

Prepared 2026-11-10T01:23:54.211Z. Source: `research/combat-probe-2026-11-10T00-23-51-476Z.ndjson`. SHA-256: `861203eb89a18dfafed9198bd7ec5b5708e0da24b0c3f41721d5e386f219dee4`.

This package prepares HR02; it does not resolve a mechanic, change the calculator, or start a live investigation. HR01 files, observer and capture are untouched. No game attachment or checkpoint update was performed.

## Scope and exact reproduction

The archived comparison reproduces exactly: **12103 paired positive-damage events, 9958 matches and 2145 mismatches**. Another1865 recorded positive-damage events lack a PreparedHit pairing and remain separate. No loss events are recorded in this sample.

The preliminary model, reproduced unchanged:
```
predicted=min(hit.hp, max(1, prepared.damage * incomingVulnerabilityMultiplier) * frozenMultiplier)
match if abs(predicted-actual) <= max(8 HP, actual*1e-5)
```

Prepared native damage is an input. This is a terminal-stage diagnostic, not independently predicted equipped-team DPS. The formula is not promoted to confirmed mechanics.

## Mismatches grouped by recorded source, element and caller scope

| Recorded source | Recorded element | Nearest hooked caller scope | Prepared element | Paired | Matched | Mismatched | Near2× mismatch bucket |
|---|---|---|---|---:|---:|---:|---:|
| unknown (recorded) | Ice | HeroStatSystem.ApplyNormalAttackDamageFromProjectile | Ice | 2732 | 2051 | 681 | 680 |
| unknown (recorded) | Fire | CombatDamagePipeline.Commit | Fire | 5634 | 5153 | 481 | 479 |
| normal (recorded) | Fire | HeroStatSystem.ApplyNormalAttackDamageFromProjectile | null | 433 | 4 | 429 | 0 |
| normal (recorded) | Lightning | HeroStatSystem.ApplyNormalAttackDamageFromProjectile | null | 697 | 488 | 209 | 33 |
| normal (recorded) | Ice | HeroStatSystem.ApplyNormalAttackDamageFromProjectile | null | 1105 | 927 | 178 | 171 |
| normal (recorded) | Poison | HeroStatSystem.ApplyNormalAttackDamageFromProjectile | null | 403 | 301 | 102 | 102 |
| direct | Ice | unobserved | Ice | 425 | 387 | 38 | 38 |
| normal (recorded) | Physical | HeroStatSystem.ApplyNormalAttackDamageFromProjectile | null | 674 | 647 | 27 | 25 |

Near2× means abs(actual/predicted−2)<=0.0002, among mismatches with positive predicted damage. It is a descriptive bucket, **not evidence of a verified universal2× effect**. Matches remain in every partition; no failures were discarded.

Caller is the nearest enclosing frame among the explicitly hooked methods. The capture did not record Commit direct return-address RVAs; all12,103 immediate caller addresses are unknown. A parent named Commit denotes nesting, not a proven exact native caller.425 pairs have no recorded enclosing scope. Separate compute-snapshot return addresses are listed in summary.json but are not joined to terminal hits.

## Pairing quality and limits

Pairs with repeated hit-input/damage keys: 0; enemy-lifetime mismatches: 0; thread mismatches: 0; chronology failures: 0. These are structural checks, not proof that all formula/target stages were captured.

Recorded source/element may reflect inherited debug context. In particular, normal-tagged groups have null prepared elements. Preserve both fields; do not fill nulls or assign proc/skill IDs based on damage magnitude.

## Evidence files

- summary.json: source/build hashes, exact model/tolerance, totals, coverage and caveats.
- groups.json: source, element, caller, combined, prepared-element, owner and observed-crit partitions, with matched and mismatched denominators.
- pairs.ndjson: all12,103 pairs, original three event payloads, raw line numbers, IDs, ancestry, prediction/residual and structural diagnostics.
- mismatches.ndjson: all2,145 failed rows, preserved in source order.
- unpaired-damage.ndjson: all1,865 unpaired damage events with reason and ancestry.
- examples.json: first3 chronological failures and first2 matches per combined group. Selection is for navigation only; the full dataset is retained.
- native-context.json: copied existing bounded function evidence, RVAs and signatures. No extraction or new disassembly.
- archive-notes.json: provenance and limitations of earlier/superseded comparisons.
- next-analysis.json: five discriminating investigations and required missing signals.
- validation.json and manifest.json: reconciliation checks and artifact hashes.

## Native entry points for the next model

- SimpleEnemy.ResolveIncomingDamageAmount @0x588330; 216 stored instructions; signature and complete bounded evidence in native-context.json.
- SimpleEnemy.ApplyIncomingDamagePipeline @0x56e020; 43 stored instructions; signature and complete bounded evidence in native-context.json.
- HeroStatSystem.ApplyNormalAttackDamageFromProjectile @0x540560; 1933 stored instructions; signature and complete bounded evidence in native-context.json.
- HeroStatSystem.ApplyIceRiftAdditionalHit @0x53fd00; 236 stored instructions; signature and complete bounded evidence in native-context.json.
- SimpleEnemy.ProcessIncomingDamageHit @0x583950; 1230 stored instructions; signature and complete bounded evidence in native-context.json.
- DamageClampRules.ClampPositiveDamageToMinOne @0x4ef640; 8 stored instructions; signature and complete bounded evidence in native-context.json.
- DamageClampRules.ClampPositiveHealToMinOne @0x4ef640; 8 stored instructions; signature and complete bounded evidence in native-context.json.
- ElementDebuffDamageRuntime.ApplyTearVulnerability @0xa10f70; 88 stored instructions; signature and complete bounded evidence in native-context.json.
- CombatDamagePipeline.Commit @0xcd60c0; 233 stored instructions; signature and complete bounded evidence in native-context.json.
- ParalysisBuffRuntime.ApplyParalysisVulnerability @0xa19f10; 57 stored instructions; signature and complete bounded evidence in native-context.json.
- PlannerTableCombatRuntime.ApplyMissileMarkVulnerability @0x8455c0; 110 stored instructions; signature and complete bounded evidence in native-context.json.
- TreasureSkillDeathGaze30000003.ApplyIncomingDamageBonusIfMarked @0x97ac30; 113 stored instructions; signature and complete bounded evidence in native-context.json.

These are method-entry RVAs, not recorded callsite RVAs. Do not claim they identify an unobserved immediate caller. The image hashes in summary.json must match before future live instrumentation.

## Earlier evidence to keep separate

- **primary-reproduced** — research/commit-pair-validation.json: Exact12,103-pair comparison replicated; full pair evidence now indexed.
- **earlier-analysis-not-merged** — research/live-paired-comparison.json: Uses latest compute snapshot per root trace/target. Snapshot preview versus actual commit association is not uniquely established.
- **superseded-analysis-not-merged** — research/live-paired-validation.json: Earlier validate-live-pairs.mjs multiplies projectile.combinedMultiplier. Later probe identifies rsp+0x94 as outgoingDamageForValidation rather than a multiplier. Its mismatch totals are not merged into the primary model.
- **earlier-stage-failure-evidence** — research/damage-stage-comparison.json: Useful rejected model evidence, not terminal HP agreement.
- **separate-supported-scalar-validation** — research/scalar-validation.json: 1,315 supported scalar outputs held out; different sample/scope and not a terminal paired-hit validation.
- **later-separate-attribution-research** — research/ATTRIBUTION_IMPROVEMENT.md: Later turret attribution was not present in this older capture. Do not retroactively assign old unknown sources/owners; consult existing explicit source evidence for future instrumentation.

## Next analysis, after the user authorizes an HR02 investigation

### HR02-A: Which actual target-stage branch produces the near-double residuals?
Descriptive ratio bucket only; no multiplier is adopted.
Required signals: unique terminal hit ID; native requested incoming amount before/after each target stage; Death Gaze/mark identity and branch result; actual frozen and vulnerability stages under the same call; HP before/after and nested child IDs.
Acceptance: Predict held-out actual damage for all retained cases using verified branch inputs; never multiply by an empirically fitted ratio.

### HR02-B: Why does recorded normal/Fire differ in429 of433 paired calls?
Recorded source/element labels may be inherited; prepared.element is null in this group.
Required signals: actual source label/element argument at Commit and terminal API; formula/crit flags and prepared layout validation for the same build; direct native callsite RVA; parent normal attack context and child context boundaries.
Acceptance: Resolve source/context and stage inputs from native paths or controlled observations. Keep ambiguous labels unknown.

### HR02-C: Which uninstrumented caller frames explain nested-Commit and unobserved-scope cases?
Nearest hooked ancestor is not the immediate caller.
Required signals: Commit return-address RVA; complete per-hit parent/child identity; actual source HeroUnit and owner context.
Acceptance: Replace scope-only caller labels with observed native caller information; do not infer it from a compute snapshot return address.

### HR02-D: How should1865 unpaired positive damage events be covered?
These are recorded HP-loss events, not missing capture events by definition.
Required signals: same terminal source API hooks; positive HP-loss event identity; owner/source context and pipeline route.
Acceptance: Either establish valid pipeline pairs or explicitly document another damage route; preserve unknown ownership.

### HR02-E: Do apparent pair-consistency checks exclude all semantic mismatches?
All recorded pairs have one hit-input/damage per key, ordered chronology, same thread and same enemy lifetime; this does not prove complete formula capture.
Required signals: native hit ID; prepared field ABI and overload signatures; reentrant context transitions; terminal requested amount and actual delta.
Acceptance: Show each recorded input belongs to the same native terminal operation. Basic key uniqueness alone is insufficient.

## Reproduce offline

`node research/prepare-hr02-evidence.mjs` regenerates only this package from the pinned local archives. No network, game access, Frida or new dependencies are used. Do not run older analysis scripts merely to read their outputs.

Read summary.json, the combined table and examples.json first; then follow raw source line locators and the relevant native-context methods. Leave HR01 running and avoid touching shared checkpoints while its model is working.
