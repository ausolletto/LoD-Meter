> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Skill casting, cooldowns and shared Castle Mana — Steam 26540892

Start with [CURRENT_BUILD.json](../CURRENT_BUILD.json), the [knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md), [unit skills](UNIT_SKILLS.md), [orange compatibility](ORANGE_SKILL_COMPATIBILITY.md), [status effects](STATUS_EFFECTS.md), and the [Mechanics Atlas](ATLAS.md). This supplement indexes published, build-matched archive findings; installed game bytes were **not** rechecked in Codex Cloud. A configured cooldown or cost is not proof that a skill was selected, available, cast or scheduled again. All Mana discussed here is the shared **Castle** resource; no individual hero Mana pool is inferred.

[SKILL_CASTING_RULES.json](SKILL_CASTING_RULES.json) holds 21 bounded confidence-1 native findings, five incomplete or unknown boundaries, configuration coverage, seven worked helper examples, and three explicitly derived cross-system implications. Each finding retains its exact archived source hash/pointer and native method pointer/RVA. [COOLDOWN_MANA_INTERACTIONS.json](COOLDOWN_MANA_INTERACTIONS.json) gives 15 targeted guarded relationships, including inherited orange-matrix IDs. Pairs absent from that ledger remain unknown.

| Separate measure | Count | Scope |
|---|---:|---|
| Configured units / skill links | 71 / 374 | Unit catalogue; links include star add/upgrade references. |
| Defined linked groups / linked level rows | 187 / 633 | Of 189 linked groups, two referenced only by disabled unit `2011` lack definitions. The database has 996 total skill-level rows, including unlinked and orange rows. |
| Linked level rows with positive raw `CD` / `InitCD` | 150 / 150 | 50 distinct linked groups in each count; raw fields alone do not establish runtime time units or scheduling. |
| Linked level rows with positive raw `CostMp` / `CostMpPercent` | 75 / 24 | 25 / 8 distinct linked groups; `CostMpPercent` is retained raw, not assigned a universal conversion here. |
| Linked skill groups with a bounded cast/cooldown boundary | 5 | `100601`, `100602`, `101801`, `101802`, `300501`; `300501` is **fixed-guard evidence only**, not a verified activation path. |
| Bounded native findings / incomplete boundaries in this supplement | 21 / 5 | Findings can concern equipment or Castle helpers, not 21 fully traced skill casts. |
| Targeted cooldown/Mana relationships | 15 | 13 guarded or incomplete classifications, two unknown pair outcomes. |

The full per-level configuration, type-code hints and raw upgrade changes remain in [UNIT_SKILL_RULES.json](UNIT_SKILL_RULES.json). For example, Time Bard `100601` has packaged `CD=45000`, `InitCD=5000`, `CostMpPercent=150` at each listed level; its `OtherEffectParam` changes from `2500` to `5000` to `6000` milliseconds. The archived active handler converts the latter parameter to 2.5/5/6 **seconds of flat removal** on eligible recipients. This is not the skill's own cooldown, a guarantee that level 3 is obtainable, or a license to interpret every `CostMpPercent` row as the same unit. [C: `SkillConfig` rows in the unit catalogue; N: `SYN-006`.]

## Execution stages and category boundaries

```mermaid
flowchart LR
  Config[Configured group and level] --> Owner[Eligible active owner / recipient]
  Owner --> Ready[Timer, busy and other readiness checks]
  Ready --> Cost[Castle Mana cost or eligible waiver]
  Cost --> Attempt[Cast or automatic-cast attempt]
  Attempt -->|success on inspected route| Effect[Skill effect and cooldown initiation]
  Attempt -->|failure or rejection| Open[Outcome requires route evidence]
  Effect --> Schedule[Remaining timer / future schedule]
  Fire[Normal attack fired] --> Proc[Orange proc guard]
  Proc --> Ready
  Schedule --> Ready
```

This is a **dependency map**, not a universal call order. `SkillCaster.ConsumeMpAndStartCd` is the inspected shared resource/cooldown boundary for the waiver and paid-credit routes. It does not establish every skill's selection priority, cancellation, interruption, initial-timer setup, auto-cast scheduler or next execution. The published `cooldown.complete-schedule` finding is explicitly incomplete: `ComputeFinalCooldownSeconds` can add a separate duration after the ordinary floor, and TwinStarChain can introduce shared cooldown behavior. The archived `cadence.scheduler` entry is unknown and concerns attack cadence, so it cannot fill the skill scheduler gap. [N: `SYN-033`; incomplete: `cooldown.complete-schedule`; unknown: `cadence.scheduler`.]

The category guards differ. Time Bard active `100601` subtracts time only for occupied valid type-0 hero slots; captain type-2 slots are excluded. Passive `100602` selects one highest-level Bard and assigns 10/15/20 duration-reduction points by configured level to the **other** occupied type-0 heroes in its three-slot row; it excludes the source, captains, towers and other rows. Radiant Combat `20000465` has a traced Captain attack-to-timer bridge for `3001`–`3004`, while Archangel `3005` skill `300501` is rejected by the inspected fixed-cooldown guard. Core Overload `20000461` uses a distinct eligible defense-tower cooldown helper. These are route-specific boundaries, not a single hero/captain/tower rule. [N: `SYN-004`, `SYN-006`, `SYN-030`, `SYN-035`, `SYN-036`, `cooldown.core-overload`.]

Automaton Core `20000430` checks cast-busy state and `nextAllowedTime`; its 0.5-second lockout advances **only after** a passive ultimate cast succeeds. A proc attempt, an attack or a cooldown reaching zero is not a successful cast. Rapid Fire `20000428` sends a nested normal-attack-fired callback during its extra shot and blocks its own recursion with `s_inRapidFire`. Whether that nested callback successfully triggers Radiant or Automaton Core remains unresolved. A cancelled or interrupted cast's rescheduling rule is not established by these findings. [N: `SYN-025`, `SYN-021`, `retrigger.rapidfire-fired`; incomplete: `SYN-022`.]

## Cooldown operations

For a positive finite base duration, the inspected ordinary helper returns `base × max(0.2, 1 − reductionPoints/100)`; nonpositive base returns zero. Negative reduction points can increase duration. At base `45 s` and `90` reduction points, its output is `45 × 0.2 = 9 s`. This is the **helper output**, not necessarily final scheduled cooldown because the extra schedule step is incomplete. Time Bard passive points join other ordinary ultimate-reduction points before this helper, conditional on the recipient using that getter. [N: `cooldown.helper`, `SYN-036`; incomplete: `cooldown.complete-schedule`.]

Flat timer removal instead uses `max(0, remaining − secondsRemoved)` after an initialized/reducible-timer and fixed-cooldown check. Time Bard at configured level 3 removes 6 seconds from an eligible type-0 hero timer: 8 seconds remaining becomes 2, while 4 becomes 0. Radiant removes `max(0, configuredSeconds) × uncappedNormalCritRate01` on its eligible normal-attack-fired callback. Current configuration supplies one second: an illustrative uncapped rate of `0.35` removes `0.35 s` per qualifying callback. This is deterministic use of a crit-rate getter, **not** a critical-hit roll. Reaching zero does not automatically cast: Mana, busy and scheduling gates are separate. [N: `SYN-003`, `SYN-006`, `SYN-030`.]

For an eligible defense tower with Core Overload, the separate helper returns `inputCooldown × max(0, 1 − max(0, parsedPoints)/100)`. Input 20 seconds and 30 points yields 14 seconds. Its route does not divide by `1+p/100`, and the ordinary 20% floor must not be substituted for it. The combination of other reduction sources with this special route is not fully established. [N: `cooldown.core-overload`.]

## Shared Castle Mana and restoration

The inspected Castle maximum is `maxMP = max(1, baseMaxMP × (1 + total.mpPctPoints/100) + total.mpFlat)`. With illustrative runtime inputs 1000 base, 10 percentage points and 50 flat, the result is 1150. Percentage acts on base before flat addition. Passive regeneration is `max(0, 1 + speedBonusPercent/100 + max(0,maxMana) × clamp(maxManaPercent,0,10)/100)` MP/s. For illustrative values 20 speed percent, 1000 maxMP and 0.5 maxMP-percent input, the helper returns 6.2 MP/s; runtime update eligibility and resource headroom remain separate. [N: `castle.mana`, `restore.passive-mana`.]

On the inspected paid Castle branch, Hen Gen `101802` receives **actual deducted MP** (`oldMP − newMP`). On an eligible cost-waiver branch reached by Infinite Arcana `20000451` or qualifying Frost Blessing `20000443`, it can instead receive the **configured positive cost** despite no deduction. Selected active Hen Gen accumulates `creditedMana/currentCastleMaxMP` toward configured 25% steps; owner replacement or a wave boundary resets the accumulator. As an illustrative input, configured cost 250 and current maxMP 1000 add 0.25 on a qualifying waiver with zero MP deducted. This does not prove the skill effect fired or that every free-cast mechanism credits the passive. Frost Blessing's `IsHeroElement(Ice)` specifically falls back from effective to base Ice; Hen Gen's level-3 runtime buff has a separate active type-0 hero waiver condition. [N: `SYN-031`–`SYN-034`, `SYN-043`.]

Basic-attack equipment recovery can request flat MP plus an eligible fraction of **Castle maxMP**: `pieceMp = mpFlat + (conditionalPercentEnabled ? maxMP × mpPercentPoints/100 : 0)`. This finding is supported incomplete for AoE/copy invocation frequency. `BeginWeaponAttack(sameVolley=true)` shares `EquipmentRestoreState` with the prior attack, including `percentManaApplied`; extra same-volley projectiles do not establish extra percentage restores. Flat restoration may differ. In every case, the requested amount is not the actual MP delta when the shared resource is near its cap. [Supported incomplete: `restore.basic-mana`; N: `restore.actual-vs-requested`, `restore.shared-volley-state`, `SYN-026`.]

Two composed implications follow without measuring a build. With a fixed positive credited cost, raising current Castle maxMP **lowers** Hen Gen's fraction per credit; if the maxMP-percent regen term is positive, the same maxMP increase **raises** that regeneration addend. Also, an eligible flat subtraction may reach zero even though ordinary duration scaling has a 20%-of-base floor. Both are mathematical combinations of cited helper rules under their guards, not guarantees about cast rates or performance. [D: `CAST-D1`, `CAST-D2` in the machine rules.]

The [interaction ledger](COOLDOWN_MANA_INTERACTIONS.json) preserves the prior orange classifications for Time Bard/Radiant, Command Aura/Radiant, Archangel's fixed guard, Hen Gen waivers and the unresolved Rapid Fire pairs. It also separates Core Overload's helper, Automaton Core's success lockout, same-volley Mana restoration, and maxMP's two different consumers. It does not promote matching skill descriptions to compatibility. Remaining work requires build-matched evidence for full skill selection, cancellation/interruption, initial-timer initialization, TwinStarChain sharing, all reset routes, actual paid-cost computation for every `CostMpPercent` skill, resource-restoration frequency, and category-wide cast eligibility. No game process, binary, private save, recording or live instrumentation was used in this Cloud pass.
