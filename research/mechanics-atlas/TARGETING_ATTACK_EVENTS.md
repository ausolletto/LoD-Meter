> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Targeting and attack events — Steam build 26540892

Start with [CURRENT_BUILD.json](../CURRENT_BUILD.json), the [knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md) and the [foundational Atlas](ATLAS.md). This supplement reuses the published database and archived, previously build-matched native instructions. The installed GameAssembly and metadata are unavailable in Codex Cloud, so their bytes were **not rechecked** for this work. [ATTACK_EVENT_RULES.json](ATTACK_EVENT_RULES.json) records exact method RVAs, instruction sites, source pointers, guards and limitations. **N** below is a narrow archived-native rule, **C** a packaged configuration value and **D** a deduction. No rule describes a live run.

## Existing foundation and event identity

`CombatAttackCadence.Advance` (`0x4eee30`) tracks cycle and event state, cancellation, next-start and an event budget. The normal-attack interval equation alone does not determine when an attack starts: scheduler state, a valid target and producer-specific gates still matter. `WeaponSkillSpecialRuntime.BeginWeaponAttack` creates per-attack state; `sameVolley=true` reuses `EquipmentRestoreState` and its critical-heal and percentage-mana latches. Rapid Fire group `20000428` dispatches a nested normal-attack-fired callback under `s_inRapidFire`; its own proc rejects recursion while other effects make separate eligibility decisions. [N: `cadence.scheduler`, `restore.shared-volley-state`, `restore.crit-formula-latch`, `retrigger.rapidfire-fired`, `SYN-003`, `SYN-021`]

```mermaid
flowchart LR
  C[Runtime attack interval] --> S[Cadence scheduler / event budget]
  T[Producer-specific target check] --> S
  S --> F[Attack-fired callback]
  F --> V[BeginWeaponAttack / volley state]
  F --> P[Optional on-fired proc attempts]
  S --> J[Projectile or direct delivery]
  J --> H[One or more target hits]
  H --> D[Damage commit / follow-up callbacks]
```

This diagram identifies **different event units**, not a single universal call stack. A fired callback, projectile spawn, target hit, damage commit and death may have different counts and ownership. A miss or rejected target can end the path earlier. No multiplier from attack speed to hit or proc count follows from the diagram. [D: **ATTACK-D1**]

## Newly bounded routes

**Summon projectile predicate.** `CombatSummonSkillBridge.UsesProjectile` (`0x5c5bc0`) reads `SkillConfigRow.BulletIId` at offset `0xd0`. A null row or empty string returns false. A nonempty value proceeds through a lookup and the predicate depends on a resolved object. This establishes a branch in the summon skill bridge, not a spawned projectile or successful hit. [N: **ATTACK-001**; `native-functions.json#/452`, sites `0x5c5bea–0x5c5c39`; `native-catalog.json` field]

For a concrete **configuration comparison**, summon `7003` references skill group `700301`; its normal-attack skill row `607` has `BulletIId="62"`, and bullet row `62` exists. Summon `7011` references group `701101`; its normal-attack skill row `614` has empty `BulletIId`. The first is a configured projectile candidate and the second fails this predicate's empty-string check, assuming those rows are passed to this method. Neither row proves a runtime spawn, owner, target or hit. [C: `SummonerConfig/7003`, `/7011`, `SkillConfig/607`, `/614`, `BulletConfig/62`; N: **ATTACK-001**]

**Primary hit and area fan-out.** `CombatSummonSkillBridge.ApplyNormalAttackHit` (`0x5c36b0`) calls `ApplySingleNormalAttackHit` (`0x5c4360`) for the primary target on its eligible path. If the positive area-radius branch executes, it calls `SkillUltimateImpactDamage.CollectRulerBandTargets` and loops over returned entries, calling `ApplySingleNormalAttackHit` for each. The archive does not establish whether the primary can also appear in that list or how many targets are returned. This is a specific per-target hit fan-out, not evidence that multiple fired callbacks occurred. [N: **ATTACK-002**; `native-functions.json#/456–/457`, sites `0x5c3a48`, `0x5c3a4d`, `0x5c3b6e`, `0x5c3c5c`]

**Projectile-hit partial order.** On a selected `HeroStatSystem.ApplyNormalAttackDamageFromProjectile` path (`0x540560`), `CombatSkillDamageDebug.BeginNormalAttack` and `PreparedHit` construction precede `CombatDamagePipeline.Commit`. Later sites attempt on-hit buff application, the after-damage passive callback, restore-piece collection, the resolved callback, carry-buff application and an Ice Rift additional hit in that order. Each later call has its own branch and eligibility. The site order is not a universal damage equation, proof of a successful proc, or proof that every hit reaches every call. The method's `dpsOwnerOverride` parameter is an attribution input, not proof of kill or reward recipient. [N: **ATTACK-003**; `native-functions.json#/222`, sites `0x541564`, `0x5416b5`, `0x541749`, `0x541d50`, `0x542010`, `0x5421c0`, `0x542657`, `0x5427a8`, `0x542863`; `damage.complete-order`, `restore.basic-mana`, `restore.crit-event`]

```mermaid
flowchart LR
  H[Eligible normal projectile hit] --> B[BeginNormalAttack / PreparedHit]
  B --> C[CombatDamagePipeline.Commit]
  C --> O[Optional on-hit buff and after-damage passive]
  O --> R[Optional restore pieces / resolved callback]
  R --> I[Optional carry buff / Ice Rift extra hit]
```

**Death and later damage notification.** In one `SimpleEnemy.ProcessIncomingDamageHit` (`0x583950`) lethal branch, `SimpleEnemy.Die` is called before control jumps to a common block containing `PassiveSkillDispatcher.NotifyEnemyDamaged`. Conditional direct-hit repeat and critical-restore sites follow. This does not reveal the internals of `Die`, reward or kill-credit assignment, and those later calls are not unconditional. [N: **ATTACK-004**; `native-functions.json#/410`, sites `0x584971`, `0x584988`, `0x584bb4`, `0x584c2f`, `0x584ce4`, `0x584d1d`, `0x584d77`; D: **ATTACK-D2**]

**On-fired attempt order.** On the selected unmuted `WeaponSkillSpecialRuntime.TryOnNormalAttackFired` (`0x96be80`) path, `BeginWeaponAttack` precedes the inspected Streamlight and Rapid Fire proc attempts; `TryProcStreamlight` appears before `TryProcRapidFire`. These are **attempt sites**. Neither effect is guaranteed to activate and the order does not describe every other handler. Radiant Combat `20000465` remains a separate eligible on-fired path: its cooldown subtraction uses `configuredSeconds × uncappedNormalCritRate01`, not a critical-hit roll. The configured one-second input is documented in the existing Atlas. [N: **ATTACK-005**, `SYN-026`; `native-functions.json#/353`, sites `0x96bf83`, `0x96c807`, `0x96c815`]

## Targeting and ownership boundaries

| Producer or route | Established | Not established by this archive |
|---|---|---|
| Hero normal attack | `HeroUnit.TryResolveNormalAttackEnemyTarget` is indexed at `0x524060`; cadence and normal projectile hit are separate routes. | Target priority, line of sight, retargeting, and whether every category follows the same resolver. |
| Captain | `CaptainHeroStatBridge.IsCaptainAttackableTarget` is indexed at `0xb544d0`; captains `3001–3004` have an attack-to-timer path and `3005` is an exception in the recorded Radiant Combat rule. | The body of the target predicate and a universal captain attack schedule. |
| Tower or turret | Configuration distinguishes defense tower, support tower and active turret rows. | The exact target selector, eligibility and projectile route for each category. `HeroUnit` method presence alone is insufficient. |
| Summon | `CombatSummonController.IsTargetWithinAttackRange` (`0x5c0380`), `TryAttack` (`0x5c1680`) and the bridge routes above are indexed. `summon.owner` records explicit owner/source scope. | The two controller method bodies are absent from the published native excerpt; range comparison, target priority and lifetime retargeting remain unknown. Summon ID cannot substitute for owner. |

`CharactorConfig.onlyHitGround` is true for two hero and two defense-tower rows, and false for other configured unit rows. This is a **configured flag**; the published excerpt does not trace it into a runtime target rejection. `CombatSummonSkillBridge.ApplyNormalAttackHit` reads `SimpleEnemy.get_IsFlyingType` in a damage-multiplier path, which is not itself a target-eligibility check. Stage power, wave, enemy category and enemy-specific mitigation must not be folded into an assumed target-selection formula. [C: `CharactorConfig`; N: `native-functions.json#/456`, `0x5c38c8`; existing `mitigation.categories`]

Existing equipment and skill effects must retain their own scopes. Rapid Fire's nested callback is not a universal extra proc. Radiant Combat's crit-rate scaling is not an observed crit. Same-volley restoration limits do not collapse all hits into one damage event. `summon.owner` distinguishes explicit source from kill and reward ownership. A legal equipment or configured skill is not proof it is equipped, triggered or inherited by a summon. [N: `retrigger.rapidfire-fired`, `restore.shared-volley-state`, `restore.crit-event`, `summon.owner`, `gear.recursion`, `SYN-026`, `SYN-037`]

The remaining questions are focused: (1) inspect the published or future build-matched body of `TryResolveNormalAttackEnemyTarget` and the captain/summon target predicates to establish ordering, range, line of sight and ground/flying gates; (2) trace each producer's scheduler-to-delivery edge, including cancellation and retargeting; (3) determine whether the summon area list can include the primary target; (4) trace `SimpleEnemy.Die` and attribution inputs before assigning kill credit or rewards. The method signatures and configuration flags alone cannot resolve these points. No live capture, game attachment, save modification, or new installed-binary check was performed.
