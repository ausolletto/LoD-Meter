> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Orange skill compatibility — Steam 26540892

This supplement connects the published [equipment lifecycle](EQUIPMENT_SYSTEM.md), [stat routes](STAT_SYSTEM.md), [attack events](TARGETING_ATTACK_EVENTS.md), and [Mechanics Atlas](ATLAS.md). Start with [CURRENT_BUILD.json](../CURRENT_BUILD.json), then [the knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md). The immutable `knowledgebase.sqlite` is the record-level index. This pass uses its archived, build-matched native evidence and configuration. The installed game binary was **not** rechecked in Codex Cloud; no gameplay, save, or live hook was used.

[ORANGE_SKILL_RULES.json](ORANGE_SKILL_RULES.json) is the ID-indexable catalogue of **all 98** `OtherSkillConfig` orange groups. Each entry retains the original description, three parameter values and units, raw condition/target/cooldown fields, positive-weight enabled legal item pools by equipment category, source pointer, bounded native route where available, and explicit unknowns. Legal pools describe possible rolls, not inventory ownership or runtime equip permission. Empty raw trigger and target fields do not mean a passive or universal effect. Description keyword hints are marked as hints, not execution evidence. `orange_research` remains historically `unverified` for every group; narrow native findings are an additional layer, not a rewrite of that status.

[ORANGE_SYNERGY_MATRIX.json](ORANGE_SYNERGY_MATRIX.json) records 26 **targeted** relationships with numeric partner IDs, activation conditions, scope, stacking, original evidence pointers and limitations. Absent pairs are unknown. The 98 orange effects have 4,753 unordered distinct-effect pairs; there is no basis to declare the uninvestigated pairs compatible. The matrix includes relevant hero skills and buffs rather than trying to enumerate every possible combination.

## Coverage, counted by different criteria

| Measure | Count | Meaning |
|---|---:|---|
| Orange effects catalogued | 98 / 98 | Names, IDs, raw configuration and legal pools match the database. |
| Effects with at least one bounded native activation or application route | 16 / 98 | A cited confidence-1 route, **not** a complete trigger or live proc profile. |
| Effects with a bounded stacking or replacement rule | 7 / 98 | The rule applies only on its named route. |
| Effects with a bounded carrier or holder eligibility rule | 8 / 98 | A route-specific recipient/carrier check; complete inventory equip permission is established for none. |
| Targeted relations with positive or conditional support | 16 | Nine conditional synergies and seven independently compatible routes. |
| Targeted conflicts / redundancies | 3 / 2 | Conflicts can be eligibility guards or status removal; redundancy is route-specific. |
| Targeted unresolved relations | 5 | Individual paths or incomplete findings do not prove combined behavior. |
| Effects with no bounded native route in this catalogue | 82 / 98 | Configuration descriptions remain unverified as runtime behavior. |

The 16 native routes include `20000418`, `20000428`, `20000430`, `20000441`, `20000443`, `20000450`, `20000451`, `20000457`, `20000461`, `20000465`, `20000485`, `20000486`, `20000504`, `20000510`, `20000513`, and `20000514`. A route can be a callback guard or getter; none by itself proves a successful proc. The seven bounded stacking/replace rules are on `20000441`, `20000457`, `20000465`, `20000485`, `20000486`, `20000513`, and `20000514`. The eight bounded carrier/holder scopes are on `20000441`, `20000443`, `20000461`, `20000465`, `20000485`, `20000486`, `20000513`, and `20000514`. These are independent counts, not a claim that the same 16 effects are fully solved. `20000446` Twin Star Link appears in configuration but has **no** enabled, positive-weight legal item pool in the indexed build.

## Activation map

```mermaid
flowchart LR
  Gear[Legal orange pool] -->|possible roll only| Equip[Equipped UID / active carrier]
  Equip --> Fire[Normal attack fired]
  Equip --> Hit[Resolved target hit]
  Equip --> Cast[Skill cost / cooldown helper]
  Equip --> Getter[Scoped passive getter]
  Fire --> Chance[Effect-specific guard and chance]
  Hit --> Chance
  Cast --> Chance
  Chance --> Success[Successful application]
  Getter --> Scope[Recipient / team / summon pool]
  Success --> Scope
```

`BeginWeaponAttack` and the normal-attack-fired callback are distinct from a projectile's per-target hit, damage, and death. Rapid Fire `20000428` can dispatch a nested fired callback under `s_inRapidFire`; that guard prevents its own recursion, while other effects still need their own guard and proc checks. Crit HP restoration and Basic Attack Mana restoration use a volley restore latch, so a same-volley extra attack is not automatically an extra restoration. Radiant Combat `20000465` removes time on an eligible fired callback using the **uncapped normal crit-rate getter**, not an actual critical-hit roll. Automaton Core `20000430` has a cast-busy guard and success-based 0.5-second internal lockout. These resolve earlier description-level ambiguities without claiming a new live frequency. [Native: `SYN-003`, `SYN-021`, `SYN-025`, `SYN-026`, `restore.crit-formula-latch`; incomplete: `SYN-022`.]

## High-impact relationship questions resolved from the archive

The relationship IDs below point into the machine matrix. “Conditional synergy” means the cited routes reinforce one another only when **all** stated guards pass. “Compatible independent” means two effects can operate on related state but no extra interaction is proven. “Conflict” means an inspected guard excludes a route or one effect removes the other's prerequisite. “Redundant” is scoped to the named getter; it does not erase every possible benefit of an effect.

| Question | Answer and exact boundary | Relations / evidence |
|---|---|---|
| Can Command Aura make Radiant remove more cooldown? | **Conditional synergy.** Eligible type-0 hero source and recipient must occupy valid slots within 0.6 world-Y. Aura adds 75 uncapped crit points per eligible copy; Radiant uses that getter on a qualifying fired callback and reducible timer. No cast-rate claim. | `01`; `SYN-002`, `SYN-003`, `SYN-007` |
| Does Time Bard passive act like Radiant? | **Independent.** Selected Bard `100602` assigns 10/15/20 duration-reduction points to other type-0 heroes in its three-slot row. Radiant subtracts time from an existing timer on fired. The source Bard, captains, towers and other rows are excluded from the passive. | `03`; `SYN-003`, `SYN-035`, `SYN-036` |
| Can both Time Bard active and Radiant shorten the same cooldown? | **Independent.** Active `100601` makes a flat timer subtraction; Radiant uses its own eligible fired callback. Both require a reducible, eligible timer. | `04`; `SYN-003`, `SYN-006`, `SYN-030` |
| Does Radiant reduce Archangel's fixed ultimate `300501`? | **No on the fixed-cooldown route.** The fixed guard blocks reduction. This is a route conflict, not evidence about other timers. | `05`; `SYN-030` |
| Does Paralyzing Strike create its own Shock prerequisite? | **No.** A target must already have Shock `100006`, then the effect's chance roll can request Paralysis `100013`. Attempted callback and successful application differ. | `06`; `SYN-009` |
| Can Paralysis and Rend both alter an incoming hit? | **Conditionally.** When a positive incoming hit meets both target-state checks, Paralysis's ×1.3 and Rend's inspected vulnerability factor run sequentially. Paralyzing Strike still needs Shock and a successful roll to create Paralysis. | `07`; `SYN-001`, `SYN-009` |
| Can Molten Core preserve Freeze or Chill for another effect? | **Conflict.** Its eligible proc removes Freeze `100011`, Chill `100005` and other slow-like buffs before its additional Fire hit. The target must already carry the state for removal to matter. | `08`–`09`; `SYN-019` |
| Do multiple Thunder Spirit Link marks multiply a target's Lightning ratio? | **No on the inspected same-target route.** The target-instance setter replaces the stored ratio. Other targets have their own state. | `10`; `SYN-010` |
| Does Limit Break restore positive attack speed under Triple Hammer Frenzy? | **No on the ordinary interval route.** Frenzy filters positive speed-point sources before the cap. Limit Break is redundant only when post-filter pre-cap APS is at most 10; above that, lifting the cap can still matter. | `11`; `SYN-023`, `SYN-024` |
| Do Summon Boost and Summon Frenzy stack on setup? | **Independent additive entries.** Eligible occupied friendly hero or turret carriers contribute 30 HP/ATK setup points per copy of each group. Frenzy's separate 50-point movement route is controller-specific, not attack speed. | `12`; `SYN-012`, `SYN-037`, `SYN-039`, `SYN-041` |
| Do Summon Count and Advanced Summoning both add requests? | **Independent additive entries** in the shared getter, one per eligible copy of each. An explicit GM override can replace normal composition. Advanced Summoning also has a separate positive-base lifetime route. | `13`; `SYN-038`, `SYN-040` |
| Does a hero skill have to call the shared summon count getter? | **Yes.** The archived producers `100401`, `101402`, `102801` call it; their summon requests receive eligible equipment count. Do not extend that rule to every summoning skill. | `15`–`17`; `SYN-038`, `SYN-042` |
| Does Hen Gen's Lightning conversion necessarily disable Frost Blessing? | **No on `IsHeroElement(Ice)`.** That helper checks effective then base hero element, so an originally Ice hero can still qualify. The level-3 runtime buff and type-0 hero conditions govern the separate waiver path. | `19`; `SYN-034`, `SYN-043` |
| Can a free cast advance Hen Gen's passive? | **Conditionally yes.** Eligible Frost Blessing `20000443` or Infinite Arcana `20000451` waiver can credit configured positive cost to selected passive `101802` despite no MP deduction. Threshold is credited mana divided by current Castle maxMP. | `20`–`21`; `SYN-031`, `SYN-033` |

The matrix additionally records Command Aura with Hen Gen's passive (`02`), Summon Boost with hero skill `100402` (`14`), and Advanced Summoning with producer `100401` (`18`). Their conditions and limitations live in the record rather than being inferred from a broad “works together” label.

## Scope and unresolved relationships

Command Aura uses source-to-recipient vertical proximity and type-0 hero slots; Time Bard passive uses a selected owner and row; summon getters enumerate occupied friendly hero/turret slots; Castle effects use registered contributors. The scopes cannot be interchanged. Summon producer ownership does not turn the spawned unit into an equipment carrier. `SummonUnit.Init` can snapshot eligible lifetime contributions; later carrier changes do not retroactively establish a new lifetime for that initialized summon. [Native: `SYN-002`, `SYN-035`, `SYN-037`, `SYN-040`, `castle.registration-lifecycle`.]

The five unresolved matrix candidates are Rapid Fire + Radiant (`22`: nested callback exists, combined eligibility not established), Automaton Core + Rapid Fire (`23`: independent guards exist, no supported pair outcome), Thunder Spirit Link + Hen Gen conversion (`24`: target and holder element tests remain distinct), Toxic Mire + Hex (`25`: Poison interaction incomplete), and Swordsong + Moonlit Reverie (`26`: Rend interaction incomplete). Extra-hit and true-damage descriptions elsewhere in the 98 records remain configuration-level unless a narrow route is explicitly cited. The database preserves historical hypotheses and source revisions; this supplement does not promote them to verified mechanics.

The remaining work requires build-matched, controlled Windows evidence for the 82 effects without a bounded native route, full runtime equip permission, actual proc distributions, shared internal cooldowns beyond Automaton Core, and effects whose published findings are incomplete. No local game bytes or private recordings were available for this Cloud pass.
