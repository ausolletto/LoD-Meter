# Additional findings and corrections — 1 December 2026

Target: Steam build 27011828. Offline inspection only; no live validation claimed.

## Primal Thunder (20000524)
Native `WeaponSkillSpecialRuntime.TryOnNormalAttackResolved` RVA 0x9b7160 checks positive damage (0x9b73b7), a valid living enemy, ownership of 20000524 (0x9b7437), and a buff receiver. It compares current stacks with the effective/clamped cap (0x9b74fc–0x9b7542). Below cap it requests configured two applications through AddBuff (0x9b763c). Already at cap it requests configured one `ElementDebuffShockChainRuntime.TryProcChainFromEnemy` (0x9b7735). Crossing the cap while adding stacks is not the already-at-cap branch on that same invocation.
No holder-element gate appears in this inspected branch. A proc request is not proof of damage delivery: downstream gates and target state still apply. No attacks/second or damage-gain estimate is established.

## Overcharged Core (20000419)
`TryProcOnNormalAttackFired` RVA 0x9d8500 advances an attack counter and arms the following invocation (0x9d8845–0x9d8869). Its chain routine RVA 0x9d7cd0 calls `ApplyLightningDamage` at 0x9d7f2c and `TryApplyParalysisArea` at 0x9d7fac. Replacing it with Primal Thunder removes this source of area Paralysis. Neither faster clears nor unchanged survival has been verified.

## Red Rose and Infinite Arcana — configuration evidence
Skill group 102401 level 3: 12-second base cooldown and 20-second buff duration. Buff 10240105 has MaxStacks=1. Infinite Arcana 20000451 describes no skill mana consumption and a 30% cooldown-skip chance. This supports a candidate swap from redundant refreshes to mana saving, but does not prove first-cast timing, uptime, or unchanged clear speed. Do not equate configured duration with measured uptime. Description and numeric buff fields differ; do not quote the buff tooltip as a verified magnitude.

## Poison Mastery correction
Do not describe its input as universally pre-mitigation. `TryApplyPoisonMastery` RVA 0x9b3910 applies the configured 0.1 ratio to its supplied damage input, then records actual returned damage under the true-damage classification. The calling normal-attack pipeline can already include resistance/defense in that input. A damage-ranking screenshot alone cannot establish the input amount, proc count, or cause of a true/poison ratio above 10%. Another player's screenshot is not local experimental evidence.
The true-poison detonation and Poison Mastery are different effects; retain the detonation conditions in the accompanying note rather than transferring them between effects.

## Gear legality
Primal Thunder belongs to the Primal weapon pool (9999024). It must not be inserted into a Mythic weapon while retaining a mismatched main-stat pool. Primal Void Gazer uses equipment 20000505 and main pool1600001; its DR main row1672 has base35–41 and +6 per enhancement in per-mille units. At +20 that is15.5–16.1% DR. Do not confuse equipment ID20000505 with the same-numbered orange skill ID in a different table.

## Remaining unknowns
Per-cast mana rejection, Hen Gen mana-free uptime, exact failed-attempt killers, and comparative clear speed for the Arcana/Primal swap remain unverified. Low sampled mana does not prove a cast was blocked. A failed raid does not prove a Castle death. No private save or raw recording is included.

## Deck status
A separate Deck Lite feedback change retains the last blocking reason. It is not a fix for the reported game closure: the cause remains unknown pending a Deck log. No compatibility guard was intentionally removed and no successful Deck runtime test is claimed by this research update.
