> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Legend of Defenders mechanics atlas — foundational systems

**Evidence boundary.** Steam build `26540892`; GameAssembly SHA-256 `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`; metadata SHA-256 `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`. The source is [CURRENT_BUILD.json](../CURRENT_BUILD.json) and its immutable SQLite database (SHA-256 `3459a8c7b34a31b2951ddf5ffbc69be30407abfbf6abf6ee59d93780f06dbc54`). Installation hashes were checked against these values on 11 November 2026. This atlas gives execution paths and cross-system implications; the database remains the record-level reference. IDs below are game IDs, not database row keys.

**Reading a claim.** `N` means the narrow method behavior was verified in build-matched native code; `C` means configuration only; `O` means observed in the current build; `D` means a deduction composed from cited findings. None establishes that an item is owned, a skill level is reachable, or a condition occurred in a particular run. Query a cited slug with `python research/knowledgebase-tools/query.py --mechanic SLUG`; its `mechanic_evidence` entries carry original source hashes and JSON pointers. The five machine-readable cross-system deductions are in [INTERACTIONS.json](INTERACTIONS.json). `千分比` divides by 1,000, `百分比` by 100, and milliseconds by 1,000; point values must then pass through the relevant native formula.

## Gameplay architecture

The configuration contains 71 units (33 heroes, 16 support towers, 13 defense towers, 5 captains, 4 active turrets), 374 unit-to-skill links, 996 skill-level rows, 97 equipment rows, 138 buff rows, 13 summon rows, 101 enemy rows, 596 talent rows and 47 treasure rows. These counts describe packaged records, not all simultaneously deployable or reachable entities. Enabled status and exact legality are separate fields. [Guide](../KNOWLEDGEBASE_GUIDE.md), `units`, `unit_skills`, `skill_levels`, `equipment_legality`, `buffs`, `summons`, `enemies`, `talents`, `treasures`.

```mermaid
flowchart LR
  Config[Unit/skill/equipment config] --> Slot[Occupied friendly HeroSlot]
  Slot --> Unit[Hero or turret runtime]
  Unit --> Attack[Attack scheduler / fired callback]
  Unit --> Cast[SkillCaster]
  Attack --> Target[Enemy and status state]
  Cast --> Target
  Slot --> Team[Scoped team and summon getters]
  Unit --> CastleContrib[Registered CastleBonus contributor]
  CastleContrib --> Castle[Shared Castle HP/MP/defense/recovery]
  Team --> Summon[Summon producer / setup / init]
  Summon --> Target
  Target --> Reward[Immediate or deferred reward route]
  Reward --> Wallet[Gold / Diamond inventory or Castle EXP]
```

This is a **dependency map**, not a universal call stack. Each edge is conditional; the following sections name the guards. In particular, an equipped object is not automatically an active Castle contributor, and a summon is not automatically an equipment carrier. [N: `castle.contributor-sum`, `castle.registration-lifecycle`, `SYN-037`; O: `castle.summon-no-duplicate-owner-gear-observed-profiles`].

## Units, attributes, and attack cadence

The focused [stat system supplement](STAT_SYSTEM.md) maps configured sources to bounded runtime routes, including the eleven attack-speed channels and their evidence limits. Its [machine-readable rules](STAT_RULES.json) distinguish archived native checks from deductions. The [targeting and attack-event supplement](TARGETING_ATTACK_EVENTS.md) separates fired, projectile, per-target hit, damage and death events, with [machine-readable bounded rules](ATTACK_EVENT_RULES.json). It leaves target priority and category-wide eligibility unresolved where method bodies are absent from the published archive.

The unit table provides base attack, raw attack interval, crit fields, category, element and enabled flag. `unit_progression` preserves level rows; a general all-stat aggregation equation is **not** established for every unit class. For an ordinary positive runtime base attacks-per-second value, the inspected normal-attack interval route adds applicable speed points, floors the speed factor at `0.05`, caps APS at 10, then takes its reciprocal: `attackCD = 1 / min(cap, baseAPS × max(0.05, 1 + applicableSpeedPoints/100))`. Limit Break `20000504` makes that cap infinite; Triple Hammer Frenzy `20000510` discards positive speed contributions source by source in this route while retaining penalties. Scheduler and target availability remain distinct from this interval equation. [N: `cadence.attack-interval`, `cadence.speed-limit`, `cadence.scheduler`, `SYN-023`, `SYN-024`].

```mermaid
flowchart LR
  A[Runtime base APS] --> B[Source-wise speed-point filter]
  B --> C[0.05 factor floor]
  C --> D[10 APS or Limit Break cap]
  D --> E[Scheduler and target availability]
  E --> F[BeginWeaponAttack / normal-attack-fired event]
  F --> G[Eligible on-fired procs]
  F --> H[Attack/volley restoration state]
```

**Event identity matters.** Rapid Fire extra shots call the normal-attack-fired dispatcher under `s_inRapidFire`; that guard blocks its own recursion, while other effects still require individual eligibility checks. `BeginWeaponAttack(sameVolley=true)` reuses the equipment restore state, so critical-heal and percentage-mana restoration can be latched across that volley. Radiant Combat `20000465` removes `configuredSeconds × uncappedNormalCritRate01` from remaining cooldown when its on-fired handler qualifies; current configuration supplies 1 second. This is deterministic crit-rate use, not a critical-hit roll. [N: `retrigger.rapidfire-fired`, `SYN-003`, `SYN-021`, `SYN-026`, `restore.crit-formula-latch`; D: `ATLAS-004`].

Target selection order and line-of-sight rules across all attack and skill producers remain unverified. A projectile graphic alone does not establish the native ranged-classification branch. [supported incomplete: `mitigation.attacker-classification`].

## Skills, cooldowns, and Mana

The [skill-casting supplement](SKILL_CASTING.md) separates configured level fields from cast guards, duration scaling, remaining-timer edits and shared Castle Mana accounting. Its [bounded rules and worked examples](SKILL_CASTING_RULES.json) and [targeted interaction ledger](COOLDOWN_MANA_INTERACTIONS.json) retain native pointers, evidence limits and unresolved scheduling paths.

`SkillCaster.ConsumeMpAndStartCd` is the central inspected resource/cooldown boundary. Ordinary duration scaling is `base × max(0.2, 1 − reductionPoints/100)` for positive base duration; **flat** subtraction from an already running timer instead uses `max(0, remaining − secondsRemoved)`. Core Overload `20000461` on eligible defense towers has a separate `base × max(0, 1 − max(0, parsedPoints)/100)` route. Fixed cooldown guards can reject reductions, including Archangel ultimate `300501`. A timer reaching zero does not prove a cast; mana and busy state still gate execution. [N: `cooldown.helper`, `cooldown.core-overload`, `SYN-005`, `SYN-030`].

Time Bard active `100601` converts its `OtherEffectParam` milliseconds to seconds and subtracts from eligible occupied type-0 hero timers; configured level 3 is 6 seconds. Passive `100602` selects one highest-level eligible Bard and assigns 10/15/20 cooldown-reduction points (levels 1/2/3) to the **other** occupied type-0 heroes in its three-slot row. Those points enter ordinary ultimate duration scaling, not flat remaining-time subtraction. The source itself, captains, towers and other rows are excluded. [N: `SYN-006`, `SYN-035`, `SYN-036`].

**Free cast / passive resource link.** For selected Hen Gen `1018` passive `101802`, `SkillGroup_101802.NotifyManaSpent` accumulates `creditedMana / currentCastleMaxMP`; each configured 25% threshold advances a step. At configured level 3, the getters return up to 60 Lightning-damage points (4 per step) and 100 crit points (10 per step). The selected highest-level owner shares one accumulator; source replacement or wave boundary resets it. A waiver from Infinite Arcane `20000451` or qualifying Frost Blessing `20000443` can credit the configured positive skill cost through `ConsumeMpAndStartCd` even with no MP deduction. Paid Castle casts instead credit actual deducted MP. Consequently, changing Castle maxMP can change threshold timing for *both* paid and waived credits; `maxMP = max(1, baseMaxMP × (1 + total.mpPctPoints/100) + total.mpFlat)`. This is a composed implication, not a measured cast-rate claim. [N: `SYN-031`–`SYN-033`, `SYN-043`, `castle.mana`; D: `ATLAS-001`].

```mermaid
flowchart LR
  W[Waiver: 20000451 or eligible 20000443] --> C[SkillCaster.ConsumeMpAndStartCd]
  P[Paid Castle MP] --> C
  C --> K[Credited cost: configured or actual deducted]
  B[Registered Castle MP contributors] --> M[Current Castle maxMP]
  K --> H[101802 accumulator]
  M --> H
  H --> S[25% steps / Lightning and crit getters]
```

Hen Gen active `101801` accepts slot content types 0, 1 and 3, excluding captain type 2. Runtime buffs `10180101`–`10180103` provide its effective-Lightning override; only level-3 buff `10180103` on an active type-0 hero enables the inspected waiver. These runtime IDs are absent from `BuffConfig`, and the arriving buff may apply after a coroutine delay. Frost Blessing's `IsHeroElement(Ice)` first checks effective character element and then base hero element, so an originally Ice hero can still qualify after this Lightning conversion. That fallback belongs to this eligibility helper, not to all elemental effects. [N: `SYN-034`, `SYN-043`].

## Equipment and team scopes

The focused [equipment system supplement](EQUIPMENT_SYSTEM.md) traces the saved-UID snapshot, bonus refresh and on-hit-candidate lifecycle, while separating configured weapon families from runtime equip permission. Its [machine-readable rules](EQUIPMENT_RULES.json) cite bounded archived native sites and explicit gaps. Read it alongside the stat and attack-event supplements.

The [orange skill compatibility supplement](ORANGE_SKILL_COMPATIBILITY.md) catalogs all 98 configured effects and separates bounded native behavior from descriptions. [Effect records](ORANGE_SKILL_RULES.json) preserve legal pools and raw parameters; the [targeted relationship matrix](ORANGE_SYNERGY_MATRIX.json) records conditions, conflicts, redundancies and unresolved pairs without treating unexamined combinations as compatible.

The focused [unit skill × orange execution deep dive](SKILL_ORANGE_DEEP_DIVE.md) joins archived fired callbacks and summon producers to five new guarded interaction conclusions. Its [method-level chains](SKILL_ORANGE_EXECUTION_CHAINS.json) and [finding summary](SKILL_ORANGE_FINDINGS.json) separate successful effects from callbacks and preserve older unknown records outside each newly resolved route.

The [execution coverage expansion](EXECUTION_COVERAGE_EXPANSION.md) traces four additional orange callback routes (`20000410`, `20000419`, `20000481`, `20000452`) to guarded downstream calls. Its [orange findings](ORANGE_EXECUTION_FINDINGS.json), [unit candidate ledger](UNIT_EXECUTION_FINDINGS.json), and [coverage report](EXECUTION_COVERAGE_REPORT.json) distinguish new bounded routes from configured-only candidates and prior compositions. Archived native evidence raises orange route coverage from 16 to 20 of 98; unit skill route coverage remains 9 of 187 defined linked groups. The matching installed game bytes were not rechecked in Cloud.

The [unit-skill supplement](UNIT_SKILLS.md) indexes all 71 configured units and their 374 skill links, with [linked level rows and bounded routes](UNIT_SKILL_RULES.json). Its [unit interaction ledger](UNIT_SYNERGIES.json) and [unit-to-orange ledger](UNIT_ORANGE_COMPATIBILITY.json) separate direct native selections, conditional compositions and unresolved candidates.

Main rolls, substats and orange groups come from distinct legality pools. Enabled row and positive weight are required; `EntryWeight` indexes substat count. Numeric rarity 4 must be retained as stored. A legal alternative establishes **possible equipment**, never runtime ownership. [C: `equipment`, `equipment_affixes`, `equipment_legality`; N: `config.wiki-conflicts`; [guide](../KNOWLEDGEBASE_GUIDE.md)].

| Mechanism | Source/recipient scope | Aggregation | Evidence |
|---|---|---|---|
| Command Aura `20000441` | Equipped source and target both type-0 heroes; valid slots; vertical world-Y separation ≤0.6 | Each eligible copy adds 75 attack and 75 crit-rate points | N: `SYN-002` |
| Time Bard passive `100602` | One selected Bard; other occupied type-0 heroes in its three-slot row | One selected assignment, 10/15/20 points by level | N: `SYN-035` |
| Summon equipment getters | Occupied friendly slot's hero, otherwise turret; no row or producer-ownership filter in iterator | Occurrence counts for each effect | N: `SYN-037` |
| Castle equipment contribution | Registered enabled non-preview contributor | Field-wise sum while registered | N: `castle.contributor-sum`, `castle.registration-lifecycle` |

These four scopes are different; a universal “team aura” abstraction would incorrectly mix proximity, row, global-slot and registration lifecycles. [D: `ATLAS-003`]. Automaton Core has a success-based 0.5-second internal lockout and a cast-busy guard; activation is not one proc per attack or per projectile. [N: `SYN-025`, `gear.auto-core-icd`].

## Buffs, elements, and status state

The focused [status-effects supplement](STATUS_EFFECTS.md) inventories all 138 configured buff rows while keeping duplicate `10320103` definitions separate. Its [rule catalogue](STATUS_RULES.json) preserves raw parameters, three runtime-generated Hen Gen buffs and bounded native lifecycle findings; the [interaction ledger](STATUS_INTERACTIONS.json) separates conditional, conflicting and unresolved relationships with unit skills and orange effects.

The table includes 138 buff rows, but runtime-synthesized buffs and duplicate numeric IDs must be treated separately. In particular, two distinct rows use buff ID `10320103`; numeric ID alone cannot choose the active definition. Configured cap and runtime effective cap can differ because native code adds dynamic bonuses and table-baseline adjustments. [C: `buffs`; N: `status.cap.100003`, `.100006`, `.100007`, `.100008`; [guide](../KNOWLEDGEBASE_GUIDE.md)].

The inspected tick bases use **different HP states**: Burn `100003` starts from `max(1, target.maxHP) × 0.002`; Poison `100007`, without talent `148`, starts from `min(missingHP, 0.5 × maxHP) × 0.005`; Rend `100008` starts from `max(0, target.currentHP) × 0.002`. Source bonuses, stack counts and other talent branches follow those bases. [N: `status.burn-base`, `status.poison-base`, `status.rend-base`, `SYN-016`].

Paralyzing Strike requires existing Shock `100006`, then its configured probability roll, before requesting Paralysis `100013` for two seconds. A positive incoming hit with Paralysis gets `×1.3`; Rend gives `×(1.3 + fullStackBonusRatio)` on its inspected route. Where both route checks apply, they are sequential. Molten Core `20000450` removes Freeze `100011`, Chill `100005`, and other slow-like buffs before its added Fire hit, so it can consume a state another effect would have used. Thunder Spirit Link's Lightning ratio is one value per target instance: its setter overwrites the stored ratio rather than stacking copies; the current 0.35 ratio yields a 1.35 helper multiplier. [N: `SYN-001`, `SYN-009`, `SYN-010`, `SYN-019`, `status.paralysis-vulnerability`, `status.rend-vulnerability`].

The effective **character** element, effective **attack** element and base hero element are distinct getters. Their precedence differs by route; the Hen Gen/Frost Blessing interaction above is a concrete example. Configuration element fields by themselves cannot establish an effect's runtime element. [N: `SYN-034`, `SYN-043`].

## Summons and turrets

Summon base HP and attack scale linearly with `max(1, level) − 1` after nonnegative base/increment clamps. This is a starting value, before setup and spatial bonuses. Shared equipment getters enumerate occupied hero/turret slots; `20000486` and `20000514` each add one count per eligible occurrence, while a separate support-`4016` term may enter the dispatcher. A nonnegative GM override replaces normal composition. Only producers that call the shared getter receive it. [N: `summon.growth`, `SYN-037`, `SYN-038`, `SYN-042`].

`SummonerStatResolver.SetupSummonUnit` adds the global `20000485`/`20000513` 30-point-per-copy pool and the **highest eligible** `100402` passive (configured 25/35/45 points) before applying one factor to initialized HP and attack. This is a setup snapshot, not a second hit multiplier. `SummonUnit.Init` adds `20000514` lifetime seconds only if configured base lifetime is positive. `CombatSummonController.Init` can add 50 movement-speed points per eligible `20000513` copy; it does not turn them into attack speed. Summon attack-timer progress uses `max(0, deltaSeconds) × max(0.01, 1 + attackSpeedPoints/100)`, a separate route from the hero interval floor. [N: `SYN-039`–`SYN-041`, `summon.timer`; D: `ATLAS-002`].

Active Archangel flags add eligible damage points and form `1 + max(0, sumPoints)/100`, subject to flag validity, expiry and horizontal distance. The inspected summon crit helper is `max(0, damage) × max(1, criticalMultiplier) × max(0, 1 + executeBonusPoints/100)`. These are narrow helper rules. [N: `summon.archangel`, `summon.crit`, `SYN-015`].

Observed `7003`, `7008`, `7011` and `7013` summon profiles lacked the hero equipment stat component on self, children and parents, and did not duplicate owner gear as Castle contributors in sampled lifecycles. That observation cannot establish every summon type or future spawn path. `7008`/`7011` use `CombatSummonController.Init`; the inspected `7013` Ice Pillar path does not, so the movement bonus above cannot be assigned to it from this evidence. [O/N: `castle.summon-components-7003`, `castle.summon-component-composition-7008-7011-7013`, `castle.summon-no-duplicate-owner-gear-observed-profiles`, `castle.summon-spawn-callers-7008-7011-7013`].

## Shared Castle

`CastleStatBonusManager` sums registered `CastleBonus` contributors by field; `EquipmentTotal` is the marked equipment subset. `PushCastleHpBonus` rejects panel previews, checks the equipment snapshot flag, gathers HP, damage-reduction and recovery fields, and registers a key. Disable, destroy and preview transitions release the key. This is method-level evidence plus sampled deployment observations; it does not prove every unit class has that component. [N: `castle.contributor-sum`, `castle.registration-lifecycle`; O: `castle.live-archangel-nonzero-eligibility`, `castle.live-solar-eligibility`, `castle.live-war-giant-eligibility`].

The field order differs by resource: `maxHP = max(1, (max(1, baseMaxHP) + total.hpFlat) × (1 + total.hpPctPoints/100))`; `maxMP = max(1, baseMaxMP × (1 + total.mpPctPoints/100) + total.mpFlat)`. For incoming positive damage, general and **one** special defense pool are used: elite/boss takes precedence over ranged, otherwise melee. Each nonnegative point pool uses `rate(p)=p/(100+p)`; the inspected route multiplies general and selected-special residuals. Whether a given producer sets ranged and elite flags remains producer-specific. Passive MP regeneration is `max(0, 1 + speedBonusPercent/100 + max(0, maxMana) × clamp(maxManaPercent,0,10)/100)` MP/s. Requested resource restoration can exceed actual capped change. [N: `castle.hp`, `castle.mana`, `mitigation.categories`, `mitigation.points`, `restore.passive-mana`, `restore.actual-vs-requested`].

## Enemies and rewards

The [enemy classification and rewards supplement](ENEMY_CLASSIFICATION_REWARDS.md) connects the completed scaling research to runtime rarity, enhancement and flying guards, mode-specific stats, and distinct Gold, Castle EXP and Diamond award boundaries. Its [rule catalogue](ENEMY_REWARD_RULES.json) indexes all 101 configured enemies and both 15-row mode catalogues; the [interaction ledger](ENEMY_REWARD_INTERACTIONS.json) marks guarded compositions and unknown reward ownership explicitly. It reuses published archived sources without a fresh Cloud binary check.

`enemies` preserves base HP/attack and increments for 101 packaged rows; `is_boss` is a config field, not a substitute for every native elite/boss predicate. Target state and mitigation classification are route-dependent. The build-matched HP, Gold/EXP and wave-stage investigation is in [Enemy and wave scaling](ENEMY_WAVE_SCALING.md); it distinguishes configured values, native branches and screenshot claims. The Otherverse resistance clamp is verified, but a nonlethal Diamond award is not. [C: `enemies`; N/limited: `mitigation.elite-predicate`, `mitigation.runtime-ranged-flag`, `rift.resistance-clamp`, `rift.nonlethal-diamonds`, `rift.execute-id-conflict`].

Reward commits split by mutation destination. Immediate `SimpleEnemy.GrantGoldRewards` clamps its request to signed Int32 before `Backpack.Add`; deferred `CoinDrop.GrantAndRecycle` accumulates pending Gold and `FlushPendingCoinGoldInternal` writes the Gold dictionary after transform and `AllowedGain`, bypassing `Backpack.Add`. `GrantExpRewards` writes **Castle** EXP and requests deferred save. `BackpackManager.Add` forwards to `AddInternal`; `GetCount` is a read. A later archived 60-second current-build observation contains two successful deferred Gold batch commits, overturning the earlier 30-second *absence of observed batches*. Initial pending amount was unknown, so those commits are not a complete earned-drop ledger. Private balances and traces are not included here. [N: `gold.immediate`, `gold.deferred`, `exp.pool`, `diamond.add-identity`; O: `ATLAS-005` in [INTERACTIONS.json](INTERACTIONS.json)].

## Talents, treasures, and progression

The normalized `talents`, `treasures`, `unit_progression` and `skill_levels` tables are configuration inventories, not proof that every row is obtainable. Concrete traced junctions include Poison talent `148` replacing the baseline missing-HP term, talent `178` adding a separate component, `100402` contributing the highest eligible summon setup bonus, support `4016` contributing separately to summon count, and Treasure Demon Whisper adding summon lifetime alongside `20000514`. Treasure `31`/Flame Gem was sampled with summon `7003`; observed requested count was `1 + globalSummonCountBonus` in that route. Each junction retains its own runtime guards. [N: `status.poison-base`, `SYN-038`–`SYN-040`; O: `castle.flame-gem-live-source-7003`].

## Cross-system dependency map and remaining gaps

| Priority | Missing rule or input | Systems unlocked | Best next evidence | Boundary |
|---|---|---|---|---|
| 1 | Common unit stat pipeline, including level, gear, buff and talent precedence by unit category | Attack cadence, skills, summons, Castle and enemy comparisons | Existing native stat resolver call graph plus `unit_progression` rows | Existing files first |
| 2 | Target acquisition and attack/event identity per producer | Attack frequency, procs, status application, reward ownership | Existing native scheduler and projectile/skill callsites | Existing files first; runtime only for ambiguous state |
| 3 | Equipment registration and legal carrier eligibility across all slot types | Team auras, summon global getters, Castle contributions | `equipment_legality`, slot lifecycle and stat resolver methods | Existing files first |
| 4 | Status application, refresh, expiration, immunity and effective cap per buff | Control chains, DoT, elemental interactions | Native buff manager routes joined to `buffs`; conflicting `10320103` rows | Existing files first; ambiguous runtime branch later |
| 5 | Skill-cost/cooldown scheduler state and actual available levels | Mana, Time Bard, Hen Gen, Automaton Core | `SkillCaster` call graph, level unlock config, native scheduler | Existing files first |
| 6 | Enemy classification and source attribution for rewards | Castle defense, status eligibility, Gold/EXP ownership | Native enemy predicates and reward callers; archived successful scopes | Existing files first; some runtime inputs unavailable |

The current database has 124 explicit `open_questions`. This ranking reflects **dependency breadth**, not a claim that each gap needs a new observation. Use `SELECT question,reason FROM open_questions` and the cited findings' limitations before starting another investigation. No game attachment or save change was used for this atlas.

