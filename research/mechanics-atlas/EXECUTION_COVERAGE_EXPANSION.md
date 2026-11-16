> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Execution coverage expansion — Steam 26540892

This focused pass starts from [`CURRENT_BUILD.json`](../CURRENT_BUILD.json), the immutable [knowledgebase](../KNOWLEDGEBASE_GUIDE.md), the [Atlas](ATLAS.md), [orange catalogue](ORANGE_SKILL_RULES.json), [unit-skill catalogue](UNIT_SKILL_RULES.json), and the [Phase 8 execution chains](SKILL_ORANGE_EXECUTION_CHAINS.json). It examines 15 candidates: 11 orange effects and four unit skill groups. Four **new, bounded orange callback routes** are supported by the published native instruction archive. No sampled unit group can be promoted to a bounded execution route. The [coverage report](EXECUTION_COVERAGE_REPORT.json) counts 16 → 20 orange effects with bounded routes out of 98, and 9 → 9 defined linked skill groups out of 187. Phase 8's five compositions remain relationship findings, not additional execution routes.

The recorded `GameAssembly.dll` SHA-256 is `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`; metadata SHA-256 is `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`. The published native instruction file has SHA-256 `2bdb7e8300a0ac24eec7f00be4e840f803e38412f1b5435253f7c6dfffb2e4ce`. Cloud can verify those published files against the immutable database's indexed method checks, but the matching installed binaries are unavailable here. These are **archived native narrow** findings, not fresh binary or live-game validation. Exact instruction sites, guards, results, and limitations are in [ORANGE_EXECUTION_FINDINGS.json](ORANGE_EXECUTION_FINDINGS.json).

This pass establishes four new effect-specific activation guard chains. It establishes **zero** new category-wide holder permission rules and **zero** new stacking rules. The configured legal orange pools place `20000410` and `20000419` on 27 sword/bow/hammer/staff items each, `20000481` on 47 such weapon items, and `20000452` on six accessories. Each native handler checks the effect group on a `HeroUnit` holder. Those checks narrow the callback's recipient but do not prove that a given inventory has the item, that every hero category can equip it, or that two weapon effects can coexist on one holder. The [equipment supplement](EQUIPMENT_SYSTEM.md) preserves the separate saved weapon/accessory snapshot and the unresolved category permission check. A weapon effect and Fortress Strike occupy distinct configured item families, but same-holder runtime compatibility remains unverified.

```mermaid
flowchart LR
  F[Normal attack fired] --> D[WeaponSkillSpecialRuntime fired dispatcher]
  D --> O19[20000419 charge counter]
  D --> O81[20000481 seed + chance]
  D --> O52[20000452 Castle maxHP ratio]
  R[Normal attack resolved] --> E[WeaponSkillSpecialRuntime resolved dispatcher]
  E --> O10[20000410 enemy + chance]
  O19 -->|charged; seed resolves| C[Chain producer call]
  O81 -->|roll succeeds| C
  O52 -->|positive request| A[Direct damage call]
  O10 -->|enemy guards pass| S[Charm application call]
```

| Effect | Newly established route | Boundary that still matters |
| --- | --- | --- |
| Enchanting Melody `20000410` | Resolved callback checks the equipped group, target, chance and enemy state before `SimpleEnemy.ApplyWeaponCharm`. Configured 50 per-mille chance, 4 s duration and 100 per-mille end-damage input are parsed for the call. | The void callee's acceptance, refresh and eventual end damage are not in this archive. |
| Overcharged Core `20000419` | Fired callback uses a per-hero counter and configured threshold 10. Reaching threshold marks a later callback as charged; that callback clears the flag and calls `ProcLightningChain` only if a seed enemy resolves. | A charged callback can be consumed without a chain. A separate resolved entry point forwards to the same handler, but its caller is unestablished; it is not evidence of a second counter. Chain hits and paralysis internals remain unverified. |
| Chain Thunder `20000481` | Fired callback checks group and seed enemy, clamps configured chance to `[0,1]`, then calls `ProcChainFromHero` after the chance test. Configured 100 per-mille is 0.1; the archived missing-row fallback is 0.05. | The producer's target count and actual hits are not established. Debug formatting in the handler is not a proc. |
| Fortress Strike `20000452` | Fired callback checks group and target, reads Castle `maxHP` (field offset `0x24`), multiplies it by the parsed nonnegative `EffectParam2` ratio and requests direct weapon damage if positive. The same getter's result is passed to a `CastleBase` method in archived Otherverse code, bounding its object identity. At a hypothetical runtime maxHP of 1,000, configured 15 per-mille requests 15 before the damage pipeline. | The call does not prove final HP loss. The separate maxHP bonus from `EffectParam` is not re-derived. |

These distinctions connect to [attack-event ordering](TARGETING_ATTACK_EVENTS.md): fired, resolved, per-target hit, and accepted damage are different stages. A nested fired callback from Rapid Fire is not itself proof that any of these effects succeeds in that context. The two chain producers share a named combat helper family but have different guards: one is threshold-charged and seed-gated, the other chance-rolled and seed-gated. Their damage, status and stacking cannot be equated from that similarity.

Seven further orange candidates were inspected without promotion: Frost Nova `20000454`, High Voltage Field `20000421`, Meteor `20000483`, Meteor Boost `20000484`, Dart `20000487`, Ice Burst `20000489`, and Ice Burst Boost `20000490`. Their archived callback bodies or shared-helper references reveal possible routes, but this pass does not establish each final effect sink and owner. The exact candidate-specific reason is in the JSON ledger. In particular, a boost sharing a helper with its producer is not an independent proc route.

Four unit groups were checked against configuration, existing reward research, and the published native archives: Gold Siphon `100801`, EXP Aura `100901`, Frost Arrow Volley `101301`, and Bullseye `102901`. Their descriptions do not establish accepted rewards, projectile callbacks, status stacks, or orange compatibility. The first two already appear as configuration-only reward candidates with unknown runtime links in [ENEMY_REWARD_RULES.json](ENEMY_REWARD_RULES.json). The [unit candidate ledger](UNIT_EXECUTION_FINDINGS.json) retains their numeric IDs and source pointers. Absence from these **selected** native archives is a publication gap, not evidence that the game omits the skills.

The remaining question for these four orange routes is the downstream acceptance inside `ApplyWeaponCharm`, `ProcLightningChain`, `ProcChainFromHero`, and `ApplyDirectWeaponDamage` under the matching build. Raising unit coverage requires an archived, hash-checked unit cast/hit body and its caller, not another reading of a skill description. No game attachment, save inspection, or new database was used.
