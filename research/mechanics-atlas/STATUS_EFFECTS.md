> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Buffs, debuffs and status effects — Steam 26540892

Read [CURRENT_BUILD.json](../CURRENT_BUILD.json), the [knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md), the [Mechanics Atlas](ATLAS.md), [unit skills](UNIT_SKILLS.md) and [orange compatibility](ORANGE_SKILL_COMPATIBILITY.md) first. This pass uses the published immutable database, packaged `BuffConfig` and archived, build-matched findings. Codex Cloud did **not** recheck installed game bytes or perform a live capture. Configuration describes possible effects; it does not prove application, uptime, ownership or every damage consumer.

[STATUS_RULES.json](STATUS_RULES.json) is the complete 138-row configured catalogue, keyed by `buff_row_key`. It retains original numeric `BuffID`, names, descriptions, debuff flag, tag/type/stack codes, configured maximum and duration, effect attribute/value/interval, `EndBuff`, source pointer and related findings. The raw effect value and interval have **no universal unit conversion** in this file. It also keeps three separately identified runtime-generated Hen Gen buffs and 14 bounded native lifecycle findings. [STATUS_INTERACTIONS.json](STATUS_INTERACTIONS.json) records 13 targeted relationships with conditions, confidence, source hashes/pointers and limitations. Absent pairs remain unknown.

| Independent coverage measure | Count | Interpretation |
|---|---:|---|
| Configured buff rows | 138 | All published `BuffConfig` rows; 121 have `IsDebuff=false`, 17 true. |
| Distinct configured numeric buff IDs | 137 | `10320103` occurs twice with different row keys and effects. |
| Configured buff IDs with at least one confidence-1 bounded finding | 7 | Burn `100003`, Chill `100005`, Shock `100006`, Poison `100007`, Rend `100008`, Freeze `100011`, Paralysis `100013`. This is **not** complete lifecycle coverage. |
| Configured rows without a bounded confidence-1 finding | 131 | Includes most attack, critical, speed, defense, resistance, recovery and other configured buffs. |
| Runtime-generated IDs absent from `BuffConfig` | 3 | `10180101`–`10180103`, tied to Hen Gen `101801`. |
| Bounded native lifecycle findings | 14 | Four cap, three tick-base, two vulnerability and five interaction/application findings. |
| Targeted interactions | 13 | Nine narrowly supported/conditional routes; four unresolved candidates. |

The two `10320103` rows must **not** be merged by ID. `10320103:Buff_10320103_BuffName` has raw `BaseDuration=3` and an `ATKSpeed` value of `1000`; `10320103:Buff_10320103_BuffName_2` has raw `BaseDuration=4` and a `normalAttackBuff` value of `100008`. Their runtime selection is unresolved. More broadly, a shared ID in a skill or talent namespace is not buff evidence; use `buffIds`, a status-specific finding, and the row key. The catalogue preserves other attributes such as attack, critical rate/damage, cooldown, movement speed, resistances, HP/MP restoration and GoldGain without treating their configured values as proven runtime formulas.

## Lifecycle evidence and gaps

```mermaid
flowchart LR
  Source[Skill / orange / talent source] --> Attempt[Application attempt]
  Attempt --> Gate[Target, immunity and proc guards]
  Gate -->|accepted| State[Buff instance and owner]
  Gate -->|rejected| NoState[No established status]
  State --> Stack[Effective stack cap]
  State --> Time[Duration / refresh / expiration]
  Stack --> Tick[Managed tick or stat getter]
  Time --> Tick
  State --> Consume[Conditional removal / consumption]
  Tick --> Damage[Damage or other effect]
  Consume --> Reapply[Possible later reapplication]
```

The arrows are possible stages, **not** a universal implementation. On the archived routes, Paralyzing Strike `20000418` requires existing Shock, a resolved normal-attack callback and a successful configured 100-per-mille roll before it requests Paralysis for two seconds. `ApplyBuff` request is not proof of landed control against an immune or boss target. Hen Gen `101801` may apply runtime buffs after an arrival coroutine; slot content types 0, 1 and 3 are eligible, captain type 2 is excluded, and the target is checked again on arrival. Only active, unexpired runtime buff `10180103` on an active type-0 hero enables the inspected Mana waiver. [N: `SYN-009`, `SYN-034`.]

Four managed stack caps use `effectiveMax = codeBase + dynamicBonus + max(0, baseMaxFromConfig − dynamicBonus − defaultTableBaseline)`. This is **not** simply serialized `MaxStacks`. With an illustrative dynamic bonus of zero, Burn `100003` is 10 (configured 10), Shock `100006` is 10 (configured 10, native default baseline 15), Poison `100007` is 15 (configured 20), and Rend `100008` is 15 (configured 9999). The dynamic bonus provider is not fully resolved; these examples are not universal live caps. Other statuses' effective caps are not inferred from this helper. [N: `status.cap.100003`, `.100006`, `.100007`, `.100008`.]

The inspected managed tick **bases**, before stacks and source bonuses, are different. For valid target maximum HP `M` and current HP `H`, Burn uses `max(1,M) × 0.002`; Poison without talent `148` uses `min(max(0,max(1,M)−max(0,H)), 0.5×max(1,M)) × 0.005`; Rend uses `max(0,H) × 0.002`. At `M=1000`, `H=400`, these bases are respectively `2`, `2.5` and `0.8` per stack before later terms. Talent `148` replaces the Poison baseline; talent `178` can add a separate component. Their full alternate formulas, actual tick scheduling, stack attribution and final HP loss are not established by these base claims. The table's Burn/Poison/Rend `Effect1_Interval=1` is a configuration field, not a newly observed one-second tick promise. [N: `status.burn-base`, `status.poison-base`, `status.rend-base`, `SYN-016`.]

Positive incoming damage with Paralysis gets ×1.3 on its inspected helper; Rend gets ×(1.3 + fullStackBonusRatio), with the full-stack bonus helper using effective cap ×0.01. If both states are active on the same valid enemy and the positive hit traverses the shared dispatcher, those modifiers are sequential: below full Rend cap, `1.3 × 1.3 = 1.69` before later mitigation and clamps. This is a target-state route, not a universal final-HP multiplier or evidence that both statuses are always active. [N: `status.paralysis-vulnerability`, `status.rend-vulnerability`, `SYN-001`.]

Molten Core `20000450` removes existing Freeze `100011`, Chill `100005`, and other slow-like matching buffs **before** its extra Fire hit. The native helper has exact IDs and a name/description/tag keyword path; the latter does not establish an exhaustive extra-ID list. Whether another attacker consumes Freeze first depends on event order. The archive does not establish generic cleanse, refresh, expiration, reapplication, immunity or per-source ownership rules for all 138 rows. Poison attribution findings retain incomplete/unknown classifications; status-generated damage cannot be assigned to a unit from a matching description alone. [N: `SYN-019`; incomplete/unknown: `poison.oversubscribed-native-partition`, `poison.rounding-residual-owner`.]

## Targeted interaction model

The [interaction ledger](STATUS_INTERACTIONS.json) distinguishes separate verified tick bases for Burn and Poison (`01`, conditional on both managed paths executing) from the **unresolved** idea that Burn pressure improves later Poison ticks (`02`). It records conditional Rend–Paralysis multiplication (`03`), Shock as prerequisite to orange Paralyzing Strike's Paralysis request (`04`), and Chill/Freeze removal by Molten Core (`05`–`06`). Poison talent `148` replaces the baseline (`07`), while talent `178` can add a separate component (`08`). Hen Gen's level-3 runtime buff has a restricted Mana-waiver route (`10`); its Lightning override does not necessarily disable Frost Blessing on an originally Ice holder because that **specific** helper checks base Ice after effective element (`09`). [N: `SYN-001`, `SYN-009`, `SYN-016`, `SYN-019`, `SYN-034`, `SYN-043`.]

Poison with Toxic Mire/Hex (`11`), Rend with Swordsong/Moonlit Reverie (`12`), and configured Ice skills with a Freeze-consuming effect (`13`) remain unknown or supported incomplete. Their skill and orange IDs appear in the ledger only as **candidates**, not as verified trigger paths. The unit-skill and orange catalogues retain those source relationships and their own limitations. Element conversion, true damage and status-generated damage need route-specific consumers; no universal elemental or true-damage formula follows from a buff name, icon or `Effect1_Attr` value.

The remaining controlled Windows work is to establish actual application versus rejection and immunity, refresh/replacement and expiration rules, per-source stack ownership, cleanses and reapplication, status-generated damage attribution, and effect-specific consumers outside the 14 bounded findings. This research pass changed no game files, saves, instrumentation, database or application code.
