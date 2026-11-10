# HR01 result — partial resolution, controlled-test checkpoint

Only HR01 was investigated. The game process was absent during the availability check; no live trial was performed, no game/save values were changed and no other agent or task was launched. Existing extraction/environment were reused.

## Confirmed narrow findings

1. **Castle registration entry point corrected.** HeroStatSystem.RebuildDebugNowCore calls PushCastleHpBonus at0x5518ff. PushCastleHpBonus0x550510 rejects _isPanelPreview at0x55053e/0x55058b; checks HeroBase and resolver object predicates; requires resolver.enableEquipSnapshot at0x550620; gathers HP, general/special DR and recovery fields; calls CastleStatBonusManager.SetEquipmentContributor at0x55082a. It caches key/manager at offsets0xc0/0xd0. PushTeamBonuses0x550860 instead calls TeamStatBonusManager.SetEquipmentContributor0x56b9d0. The previous direct Castle association with PushTeamBonuses is **contradicted**.
2. **Removal lifecycle.** SetPanelPreview0x552b50 sets preview=true and jumps to ReleaseGlobalBonusContributions; OnDisable calls it at0x54f55d; OnDestroy jumps at0x54f4b2. ReleaseGlobalBonusContributions0x5523b0 clears cached key/manager references and, for nonzero key and valid cached Castle manager, invokes CastleStatBonusManager.RemoveContributor at0x5524a2. These are component-level rules, not proof of every unit-class creation/registration route.
3. **Classification input.** CastleIncomingDamageMitigation.ApplyIfCastleTarget0x4e45f0 calls an unresolved predicate at0x5a2230 (call0x4e46b2), reads SimpleEnemy.isRanged at offset0x340 (0x4e46ef), and selects boss pool first, otherwise ranged/melee. The selected pool comes from runtime attacker state; no projectile-visual classification occurs in this selector. The predicate body/initialization of isRanged still needs tracing. SimpleEnemy.ApplyCastleDamageMitigationIfNeeded0x56cb60 conditionally forwards rawDamage and itself to the selector at0x56cbf0; its Castle-object guard and all upstream callers are not yet fully resolved.
4. **Rounding.** ApplyFromStatBonus0x4e44e0 and the inlined selector execute scalar binary32 add/div/sub/mul stages. The existing P/(100+P) rule was reused, not re-extracted. New calculator helper castleIncomingDamageF32 rounds each native arithmetic stage, requires explicit observed flags and does not infer a category. There is no integer rounding in these stages. At extreme finite points, float32 saturation can produce rate1: absence of a hardcoded cap does not imply infinite numeric precision. This is a transcription edge case, not an observed attainable loadout.
5. **HP changes.** ApplyCastleHpBonusNow0x4db660 uses binary32 max-HP arithmetic at0x4db748–0x4db763. With fillToFull=false it computes oldHP/oldMax when oldMax>0, otherwise ratio1, multiplies newMax and clamps to[0,newMax] (0x4db76c–0x4db7a3). With fillToFull=true it assigns newMax. It stores floats and performs no integer rounding in this method. castleHpTransitionF32 exposes this verified branch through calculateVerified.

Numeric equipment IDs, exact formulas, native references/ranges and resolving tests are in the four new entries of mechanics-database.json: castle.registration-lifecycle, mitigation.runtime-ranged-flag, mitigation.binary32-order and castle.hp-transition-binary32. The existing castle.deployed-eligibility entry remains **inferred**, with corrected evidence. mitigation.attacker-classification remains **unverified**.

## Specific missing tests / remaining unknowns

HR01 status: **blocked_missing_controlled_test**, not complete.

- Run with the game active and one identifiable carrier: inspect contributor keys/Total/EquipmentTotal before and after deploy, bench, panel preview and destroy. Repeat hero, tower, captain and summon; record component/resolver presence, enableEquipSnapshot and lifecycle callbacks. Absence of a unit-type gate inside PushCastleHpBonus does not prove all types call it.
- Resolve the existing callee0x5a2230 and isRanged initialization/callers. Capture an ordinary melee/ranged attacker and melee/ranged elite/boss, recording selected flags, raw damage, MitigationResult, Castle HP before/after and other defensive effects. In particular, test ranged bosses with differing Elite/Ranged pools.
- Compare binary32 prediction bit-for-bit against the native result at decimal and large-point inputs; separately observe the final Castle HP mutation. No claim is made about integer display rounding, shields, minimum damage or bypass outside these inspected stages.
- Change one HP contributor while Castle is damaged, capture fillToFull plus old/new HP/maxHP and verify preserved ratio. Current offline tests validate transcription and guards, not this missing gameplay experiment.

These require a running controlled game session; no live result has been invented. Exact preset impacts still need the ten preset definitions.

## Integration and validation

castle-mechanics.mjs contains the new helpers; mechanics.mjs exposes them through the existing build/status whitelist. research/hr01-findings.mjs updates the database reproducibly; build-mechanics.mjs applies that narrow update during future builds. The full extraction/data generator was not run. Desktop packaging includes the new helper dependency. Legacy ideal-arithmetic helpers are preserved for compatibility and are not silently advertised as exact float emulation.

`npm test`:44 passed,0 failed. New regression tests distinguish float32 saturation from double arithmetic, verify category precedence and explicit-flag/build rejection, exercise HP ratio/refill/clamp branches, and assert every pre-existing non-HR01 finding remains unchanged. These are offline transcription/regression tests; no new native numeric calls were made.

Previous versions of changed checkpoint/database/helper-generation files are preserved in research/hr01-before. Native instruction archives and unrelated source/research remain intact. Resume HR01 from this report and the updated HR01 package; do not proceed automatically to HR02.

## HR01 live update — 2026-11-10T01:04:12.916Z

Predicate0x5a2230 resolved: runtime rarity>=2 OR Unity-valid parent MonsterEnhancementRuntime._isEnhanced, for a valid enemy.24 controlled native mitigation cases and18 observed calculations match bit-for-bit;36 native contributor-addition field results match.56 tests pass. Controlled deployment remains blocked by two game-window screenshot timeouts; normal-enhanced/rarity2 and HP-change cases remain untested. See research/HR01_LIVE_RESULT.md. Earlier game-closed and unresolved-predicate statements are historical and superseded. HR01 only; no HR02 continuation.
