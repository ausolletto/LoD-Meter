# Captain skill ownership and reflection classification

2026-11-10. Observational hooks only; no game files, saves, targeting or combat values changed.

## Investigation

The previous poison-validation sample left 718,027,136.4375 source-less damage and 3,792,282.015625 uncovered poison damage. Native backtraces identified CaptainHeroStatBridge.ApplyCaptainFixedSkillDamage and TalentSkillLightningBarrier130.TryReflectRangedHitToAttacker. Existing extraction was reused; only missing CaptainController metadata and selected functions were added.

CaptainController.ownerHero is a HeroUnit field at offset 304 (0x130). Native fixed-skill code validates that owner, refreshes combat state, reloads ownerHero at RVA 0xb525c2, and passes it into the damage context before calling TakeDamageAndGetActual at 0xb5265c (return 0xb52661). This is a direct owner reference, not an inference from captain type, damage size, lineup or timing.

The new scope resolves ownerHero through StatOwnerHeroId at hit time. It retains a stable native pointer rather than retaining Frida's transient argument array. Missing/unreadable owners return null, null captain scopes block borrowing an outer proc owner, and conflicting validated contexts remain unknown. No owner pointer is persisted across pooled instances outside the synchronous scope.

Lightning Barrier reflection has no explicit hero owner argument; it receives attackerEnemy, Castle damage and impact position. It is now labelled lightning-barrier-reflect and blocks borrowing a hero context. Its damage remains unknown to units. No hero ownership is invented for a Castle/talent mechanic. Kill-credit capture is unchanged.

## Validation

The first 15-second sample had no captain hits; its remaining unknown was poison residual and reflection. A subsequent idle 45-second sample had no damage and was not treated as validation. After combat resumed, the 45-second retry captured:

- 47,024 actual damage events; total 66,223,939,788.65625 before and after.
- Unknown excluding captain scope: 440,999,854.4453125.
- Unknown with captain scope: 23,687,292.9453125.
- Recovered: 417,312,561.5 across 34 captain hits, explicit owner 3005.
- Known-owner changes: zero. Loss events: zero.
- Remaining: 23,395,708.9453125 poison residual, 291,584 Lightning Barrier reflection.

The baseline removes only the captain scope and retains the current poison and reflection handling. These are same-event attribution comparisons, not separate battle damage comparisons. The reduction is 94.63% of this sample's unknown damage, not a guaranteed future rate.

Evidence: attribution3-callees.json, captain-catalog.json, attribution3-disassembly.json, attribution3-validation-summary.json and its raw NDJSON. The 34 real captain hits are preserved in samples/captain-ownership-verified.ndjson and covered by replay tests. summarize-attribution3.mjs reproduces the comparison.

## Delivery and limits

All previous captures and source backups are preserved under research/backups. The desktop package's collector assets are updated only after successful live validation. No active collector was stopped. Restart capture to load the new hooks. Existing poison-credit behavior and its conservative residual handling remain unchanged. Captain damage element remains unknown when no element context is captured. Future work can investigate poison residual credit sources without distributing them by assumption.
