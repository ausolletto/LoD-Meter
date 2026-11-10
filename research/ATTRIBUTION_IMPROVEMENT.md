# Evidence-based turret attribution

2026-11-10. Existing capture and damage aggregation preserved.

The original historical capture contains 51,442,276,609.916 unattributed damage in 3,949 hits. It remains unchanged; no retrospective ownership was invented.

A new observational live trace identified unknown damage returning through SkillGroup_TurretLaunch.ApplySkillDamageWithElementTint (RVA 0x864c30). Runtime metadata identifies argument 2 as HeroUnit source. Native instructions save r8 into rdi, use that source, and call SimpleEnemy.TakeDamage at 0x864d68; the sampled return address is 0x864d6d. This provides synchronous owner evidence without using damage size, proximity or lineup assumptions.

Added an optional signature-checked owner scope at that terminal method. It maps the source through the existing StatOwnerHeroId resolver. Existing conflicting CurrentAttacker/owner-scope evidence still leaves damage unknown. A null turret owner blocks borrowing an outer owner scope. No game methods are replaced and no combat state is written.

Added a source-only hook for ApplyElementDebuffTickDamage, because periodic ticks bypass the previously hooked ApplyDamageAndNotify wrapper. Its buff ID labels the source; neither the representative runtime nor last stack applier is treated as owner.

## Live validation

See attribution-validation-summary.json and its raw NDJSON. A 15-second observational run recorded 34,874 damage events totaling 49,906,315,490.55859. For each event the probe retained attribution without the new turret scope alongside production attribution:

- Unknown without turret scope: 1,249,955,083.875.
- Unknown with turret scope: 604,623,173.75.
- Recovered: 645,331,910.125 across 97 hits (51.63% of baseline unknown damage).
- Recovered owner ID: 2002 (Glacier in the current name table).
- Previously known owners changed: 0. Loss events: 0.

This is an attribution comparison on identical HP-loss events, not a comparison of separate battles and not evidence of a damage/DPS increase. Unknown percentages vary by encounter. The baseline field measures removal of the new turret scope; the status-label hook remains active in both decisions. Remaining unknown paths include poison and a separate native caller near 0x91c4f9, which is not assigned an owner by this change.

## Validation and delivery

41 automated tests pass, including explicit-source turret ownership, nested scope cleanup, null source handling, signature coverage and status ticks without fabricated owners. Full historical replay benchmark passes with exact original totals and SHA256. Native desktop package builds and its replay/self-test passes.

Source files and the existing desktop package's three collector assets were backed up under research/backups before replacement. The desktop package at dist/LoD-Meter-0.5.0-win-x64 now includes these hooks. Existing running collectors keep their loaded code until capture is stopped and started again. No active recording was stopped. The independent validation package is dist/attribution-check-1.
