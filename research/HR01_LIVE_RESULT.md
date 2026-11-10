# HR01 live follow-up

The previous game-closed blocker is superseded. Two bounded15-second research samples ran against the matching installed build. No gameplay fields, roster, save or targeting values were written. Controlled calls used isolated value buffers for native arithmetic; combat/contributor events were observations of the current encounter.

## Predicate resolved and integrated

RVA0x5a2230 is MonsterRareUtility.IsEliteOrBossForDamage:

```
if enemy is not Unity-valid: false
else if enemy.monsterRare >= 2: true
else:
    enhancement = enemy.GetComponentInParent<MonsterEnhancementRuntime>()
    return enhancement is Unity-valid && enhancement._isEnhanced
```

The rarity field is SimpleEnemy+0x284. The fallback flag is MonsterEnhancementRuntime+0x2d. The managed generic MethodInfo resolves specifically to **GetComponentInParent**, not GetComponent. SimpleEnemy.isBoss is not directly read by this predicate. Consequently an enhanced ordinary enemy can qualify for the Elite/Boss reduction pool through its parent component; this fallback is confirmed by the native path and metadata, not yet by an isolated enhanced-only live case.

All92 captured predicate instructions match the installed DLL bytes. Sources: hr01-live-discovery.json, hr01-enhancement.json, hr01-live-tests-v2.json and hr01-live-validation.json in research/. The existing extraction/environment were reused.

The build-guarded calculator now exposes mitigation.elite-predicate → castleAttackerFlags. It requires observed validity/rarity/ranged state and, when rarity<2, the resolved parent's enhancement state. Missing inputs throw. The helper does not guess classification from names, projectile visuals or configuration rarity. The universal attacker-route finding remains unverified because not every Castle caller has been covered.

## Actual test coverage

-24 controlled native ApplyFromStatBonus cases: all match castleIncomingDamageF32 **bit-for-bit**, including all combinations of supplied elite/ranged flags, observed decimal pools and extreme float32 saturation.
-3 controlled CastleBonus.op_Addition cases across all12 fields (36 field results): all match binary32 addition, including a precision-loss discriminator. These tests prove arithmetic, not deploy/bench eligibility.
-18 naturally occurring ApplyIfCastleTarget calculations: all match the calculator bit-for-bit. The attacker observed for these incoming hits is rarity3 and isRanged=true. The result selects the Elite/Boss pool; its usedSpecialRangedTrack=false field is a selected-track indicator, not the attacker's raw ranged flag. In this live loadout Elite and Ranged point values were equal, so the branch evidence and controlled differing-pool cases matter in addition to numeric equality.
-Predicate observations cover ordinary rarity1 melee/ranged false returns, a null enemy false return and a rarity3 ranged boss true return. The normal-enhanced fallback and rarity2 were not isolated live.
-The second sample contains1475 SetContributor and1435 RemoveContributor calls, with6 total-changing transitions. No SetEquipmentContributor, PushCastleHpBonus or deploy/bench lifecycle transition was observed. These calls must not be represented as2910 independent contributor activations or as controlled deployment tests.
-9 terminal Castle TakeDamage observations record actual before/after HP, including a zero-delta call. Their net HP changes are not universally equal to the earlier mitigation stage; subsequent defensive/healing effects remain outside the verified arithmetic profile. No full survival agreement is claimed.
-Both probes reported zero script errors.56 project tests pass, including exact native fixtures, parent-enhancement classification, unknown-input rejection and existing preservation checks.

## Remaining specific blocker

HR01 is still **partially resolved**. Game-window screenshots timed out twice, including after raising the window. Accessibility exposes only the window/title controls. No reliable roster UI controls were available for the requested controlled bench/deploy matrix, so no roster changes were made.

The next test needs a controllable game window, or user-performed actions while the HR01 observer records: bench and redeploy one identified hero, then repeat a tower/captain and spawn/despawn a summon. Record contributor keys, equipment totals, resolver presence, enableEquipSnapshot and preview/disable/destroy callbacks. Also isolate a rarity1 enhanced enemy and rarity2 enemy with parent component state, plus a damaged-Castle HP contributor change. Do not alter battle fields to manufacture those cases.

Reproduce native/observational capture: node research/hr01-live-tests-v2.mjs. This runs15seconds, calls only native arithmetic on private buffers, writes a local research result and detaches. Preserve/rename its prior result before another run. Offline validation: node research/validate-hr01-live.mjs and npm test. The raw current samples are retained; no extraction should be repeated to resume.

No other agent, model switch or HR02 work was launched. Earlier HR01 files are retained as history; this report supersedes their unresolved-predicate/game-closed claims.
