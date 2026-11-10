# Remaining unknown damage: second pass

2026-11-10. The prior validation's remaining unknown damage was 317,768,886.25 poison and 286,854,287.5 without a source label. These are historical sample totals, not current session totals.

## Verified improvement

The unknown caller returning at RVA 0x91c4f9 resolves to TalentSkillAbsoluteZero86.TryExecuteOnIceAttack(HeroUnit attacker, IDamageable target), starting at 0x91c190. Native code calls SimpleEnemy.TakeDamage after checking execution eligibility/chance. Added a synchronous attribution scope that reads only the explicit attacker argument and maps it through StatOwnerHeroId. It does not infer ownership from an ice element, unit name, probability or target health. It does not alter execution chance, damage or gameplay. A null explicit owner is a boundary against borrowing an outer proc scope; conflicting validated contexts still remain unattributed.

Evidence: attribution2-callees.json, attribution2-disassembly.json, attribution2-validation-summary.json and its raw NDJSON. The live comparison excludes only the execution scope from its baseline, retaining the previously installed turret hook.

15-second sample: 20,715 damage events; total observed HP loss 23,744,358,919.359375. Unknown without execution scope 54,710,296.25; unknown with scope 29,106,572.25. Recovered 25,603,724 from one execution hit with explicit owner ID 1014. Previously known owners changed: zero. Loss events: zero. This is a comparison of attribution on identical damage events, not proof of increased combat damage. One execution is insufficient to estimate a stable overall reduction rate.

## Poison investigation and limits

Native ApplyElementDebuffTickDamage calls TakeDamageAndGetActual, then RegisterBuffDamageToHero. Its shared-source branch scales a contribution by its ratio to the total and multiplies by actual damage returned from the hit. Its other branch reports an explicit source from the buff runtime. Metadata for RegisterBuffDamageToHero identifies sourceHero, damage, rt and damageReceiver arguments.

This is promising direct game-credit evidence, but the collector currently emits HP-loss events before those post-hit credits occur. Simply assigning the representative buff runtime or last-applier would misattribute shared ticks. A future implementation must buffer/reconcile credits to the exact receiver, nested tick and measured HP loss, validate the floating-point ABI, reject missing/conflicting/incomplete credits, and avoid double-counting. No poison damage was assigned in this pass. Native game-credit amounts are not themselves extra damage events.

## Preservation and delivery

Original source and packaged collector assets were backed up under research/backups before replacement. Only optional observational hooks, their discovery catalog and tests were changed; raw historical captures, game files and save data were untouched. The existing 0.5.0 desktop package contains the updated collector assets. Running collectors retain their loaded code until capture is restarted. No active recording was stopped.
