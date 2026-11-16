> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Stat system — Steam build 26540892

Read [CURRENT_BUILD.json](../CURRENT_BUILD.json), the [knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md), and the [foundational Atlas](ATLAS.md) before applying these rules. The published database is the record-level source. This supplement uses its configuration rows and the already archived, build-matched native index; Codex Cloud has **not** rechecked the installed GameAssembly or metadata bytes. The machine-readable [stat rules](STAT_RULES.json) give exact method RVAs and source pointers. Here **N** means a narrow rule from the previously byte-validated native archive, **C** a packaged configuration value, and **D** a deduction from those rules. None is a live measurement of a particular equipped unit.

## Sources and category boundaries

| Source | Published record or established route | What it establishes |
|---|---|---|
| Base unit | `CharactorConfig` has 71 rows: 33 heroes, 5 captains, 16 support towers, 13 defense towers, 4 active turrets | `OriAtk`, `OriAtkSpd`, `CritRate`, `CritDamage`, `Range`, `LevelUpGroupID`, and `StarUpGroupID` are configured inputs, not already resolved combat values. [C] |
| Progression | `CharactorLevelUpConfig` and `CharactorUpgradeConfig` | Level rows carry `ATKUpgrade`/`ATKFomula`; star rows can carry `AttriUpgrade`, `AllATKUpgrade`, and skill changes. Their presence does not establish a universal final-ATK equation or that a level/star is reached. [C] |
| Equipment | `equipment_legality`, `equipment_affixes`; `HeroEquipStatResolver` | Exact legal pool, enabled flag, and positive weight precede a rolled stat. Runtime snapshots, holder eligibility and effect route are separate. [C/N; `castle.registration-lifecycle`] |
| Talents, treasures, buffs | `TalentNodeConfig`, `TreasureConfig`, `BuffConfig`; `PassiveSkillDispatcher`, `BuffReceiver` | Configured effect, active talent/treasure, and runtime buff state are distinct. Two `BuffConfig` rows share ID `10320103`; never select one by ID alone. [C/N] |
| Shared and temporary state | `TeamStatBonusManager`, `CastleStatBonusManager`, hero speed channels | Registered contributions and current runtime conditions determine participation. A saved item or configured skill does not prove an active contribution. [N] |

```mermaid
flowchart LR
  C[CharactorConfig base and progression groups] --> R[Unit runtime / HeroUnit]
  E[Legal equipped roll] --> ES[HeroEquipStatResolver snapshot]
  ES --> H[Holder stat channels]
  ES --> G[Eligible registered shared bonus]
  T[Active talent / treasure] --> H
  B[Runtime buffs and conditions] --> H
  H --> P[Route-specific attack, crit, speed, cooldown, range]
  G --> X[Team or Castle total]
  X --> P
  S[SummonerConfig base and level] --> SU[SummonerStatResolver]
  SU --> SS[Summon setup snapshot]
  SS --> SP[Summon-specific attack / timer routes]
```

The arrows show dependencies, not one formula shared by every recipient. `HeroUnit` methods also serve several configured categories, but this archived call graph does not prove that every hero, captain, tower or turret executes every resolver branch. Summons use `SummonerStatResolver` and their own timer rule. [N: `summon.growth`, `summon.timer`; D for the map]

## Newly bounded attack-speed rules

`HeroUnit.RecalcAttackCD_ByAtkSpeedBuff` (`0x514460`) reads eleven separately stored single-precision point channels. It sums them in the order below; the field names and offsets come from `native-catalog.json`, and the additions are in `native-functions.json#/339` at `0x514784–0x5147e5`. [N, **STAT-001**]

| Channel | HeroUnit offset | Producer or boundary |
|---|---:|---|
| equipment | `0x5ec` | `HeroStatSystem.RefreshWeaponAttackSpeedContributionNow` |
| current BuffReceiver contribution | `0x550` | `HeroUnit.GetAtkSpeedPercentFromBuffReceiver` |
| field Burn | `0x5fc` | separately stored runtime channel |
| Solar `300102` | `0x600` | separately stored runtime channel |
| Flash `101902` | `0x604` | separately stored runtime channel |
| Speed Band `100901` | `0x608` | separately stored runtime channel |
| Drum Beat `100702` | `0x60c` | separately stored runtime channel |
| War Giant time dilation attack speed | `0x614` | separately stored runtime channel |
| treasure | `0x5f0` | `SyncTreasureAttackSpeedToHeroUnit` |
| talent | `0x5f4` | `SyncTalentAttackSpeedToHeroUnit` |
| attributes | `0x5f8` | `SyncAttributeAttackSpeedToHeroUnit` |

The same method calls `PassiveSkillDispatcher.WeaponBlocksAttackSpeedBonuses`. When it returns true, each **positive** channel is replaced with zero before the sum; a zero or negative channel remains. This applies to all eleven listed channels, including buffs and talents, not only equipment. The method then uses `max(0.05, 1 + points/100)`, the normal-attack speed limit, and the reciprocal interval. The cap is normally 10 attacks/s; `20000504` changes that cap to infinity. These final floor/cap rules were already recorded as `cadence.attack-interval` and `cadence.speed-limit`; the exact channel list and per-channel gate are the new boundary. [N, **STAT-001**; existing knowledgebase slugs]

```text
eligible_i = (weaponBlocksSpeed && channel_i > 0) ? 0 : channel_i
points = float32_add_in_native_order(eligible_equipment, eligible_buff, ... eligible_attributes)
attackCD = 1 / min(normalAttackSpeedLimit, runtimeBaseAPS × max(0.05, 1 + points/100))
```

`RefreshWeaponAttackSpeedContributionNow` (`0x552000`) sends `max(0, equipmentSnapshot.speedPoints) + PassiveSkillDispatcher.GetWeaponAttackSpeedPercentPoints(unit)` into `HeroUnit.SetEquipAtkSpeedPercentPoints`. The nonnegative clamp applies to the snapshot component **before** adding the weapon passive result; it does not prove the combined channel is nonnegative. The resolver must be enabled for the snapshot component, while the passive query is separate. [N, **STAT-002**; `native-functions.json#/249`, `0x5520c7–0x55212b`]

`SyncAttributeAttackSpeedToHeroUnit` (`0x552cb0`) starts at zero and reads `HeroAttributeStatResolver.GetAtkSpeedPercentPoints` only when that resolver is present and `enableAttribute` is true. It then passes the result, including zero, to `HeroUnit.SetAttributeAtkSpeedPercentPoints`. Attribute disablement therefore clears this one feed in the observed sync path, while the other ten fields are read separately by the interval method. [N, **STAT-003**; `native-functions.json#/247`, `0x552d03–0x552d66`]

`RebuildDebugNowCore` calls the weapon, treasure, talent and attribute sync methods in that order on its initialized `HeroUnit` path (`0x551415–0x551438`). Treasure sync queries `GetTreasureFieldAttackSpeedPercentPoints`; talent sync starts with `GetTalentAttackSpeedPercentPoints` and may add another scoped term after unit-mask and element checks. These are refresh edges, not proof that every gameplay change invokes this debug rebuild or that all categories receive every term. [N, **STAT-004**; `native-functions.json#/244–/247`]

Two deductions follow. Disabling the attribute resolver cannot by itself zero equipment, treasure or buff speed channels; their fields remain independent (**STAT-D1**). Removing the 10 APS cap with `20000504` does not restore positive channels suppressed by the weapon-blocking branch (**STAT-D2**). Both require the relevant runtime conditions and are not new measured effects.

## Worked configuration calculations

The legal main affix `787` belongs to equipment IDs `20000105` and `20000106`. Its configured attack-speed range is raw `50–80 千分比`, or 5–8 percentage points after the documented per-mille conversion. For a **conditional** 50 roll on an eligible active holder, if the equipment resolver contributes those 5 points and all other channels are zero, a runtime base of 1 attack/s gives `1/(1×1.05) ≈ 0.95238 s` per attack. The 1 attack/s input is illustrative because `CharactorConfig.OriAtkSpd` has not been traced all the way to `runtimeBaseAPS`. If the blocking weapon condition holds, that positive 5-point channel is suppressed and this example returns to 1 s. Configured legality and arithmetic do not prove the player owns, equips or activates either item. [C: `equipment_affixes/787`, `equipment_legality`; N: **STAT-001**, `cadence.attack-interval`]

`SummonerConfig.Id=7003` has `baseHp=50`, `IncreaseHp=5`, `baseATK=10`, and `IncreaseATK=5`. At a **conditional resolved summon level 4**, the existing `summon.growth` formula gives base HP `50+5×(4−1)=65` and base ATK `10+5×(4−1)=25`, before `SummonerStatResolver.SetupSummonUnit` applies eligible setup bonuses. This calculation says nothing about an actual spawned `7003`, its owner, or a hero's attack-speed channel. [C/N]

For comparison, `CharactorConfig.HeroId=1001` stores `OriAtk=12`, `OriAtkSpd=1250`, `LevelUpGroupID=1001`, and `StarUpGroupID=1001`. Its star rows include `AttriUpgrade=500` at stars 1 and 3 and a skill upgrade at star 2. These are **inputs**, not a justified final attack or speed calculation: the published archive does not map every progression transform and effective holder state into one result. [C]

## Other stat categories and precise gaps

| Category | Established rule | Missing link for a complete unit stat |
|---|---|---|
| Attack and damage bonus | `HeroStatSystem` has distinct attack-power, damage-bonus and damage-rate routes; `summon.growth` and `SYN-039` define summon base and setup values. | Complete base/level/star/equipment/talent order through `HeroBase.CalcFinalAtk` and each producer's hit route. Do not combine these as one multiplier. |
| Critical chance/damage | `HeroStatSystem.GetUncappedNormalAttackCritRate01` and element-specific crit-damage snapshots are indexed; `summon.crit` is a separate narrow helper. | Full holder/target inputs, caps and whether a particular skill uses normal-hit crit. |
| Cooldown | `cooldown.helper` and `cooldown.complete-schedule` record duration scaling, floor and separate schedule step; Time Bard `100602` is row-scoped. | Actual cast availability and all producer-specific overrides. |
| HP, defense, recovery | `castle.hp`, `castle.mana`, `castle.contributor-sum`, `mitigation.categories`, and `restore.actual-vs-requested` give shared Castle rules. | A universal hero/tower HP or defense resolver; whether each deployed unit registers a contributor. |
| Range | `HeroUnit.CalcWorldRangeFromPercent` and `RecalcAttackRangeBySlotPenalty` are indexed. | Body-level transform from configured `Range` and holder/slot context; no universal range formula here. |
| Summons | `summon.growth`, `summon.timer`, `SYN-037`–`SYN-042` give base, setup snapshot and eligible shared getters. | Apply only to producers calling those getters; sampled `7003/7008/7011/7013` component absence does not generalize to every summon. |

Next evidence within the existing archive should answer only these stat-system questions: (1) which `CharactorLevelUpConfig` and `CharactorUpgradeConfig` rows `HeroBase.CalcFinalAtk` consumes, in what order and with what clamping; (2) which `HeroUnit` categories call each speed setter and when the component is cleared on deactivation; (3) the exact range conversion and captain/tower/turret overrides; (4) which attack, crit and damage-bonus pools each producer reads. The present archive proves the bounded speed rules above and preserves the remaining relationships as unknown. No experimental diagnostics or live capture were run.
