> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Enemy classification, rewards and modes — Steam 26540892

Start with [CURRENT_BUILD.json](../CURRENT_BUILD.json), the [knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md), the [Atlas](ATLAS.md), and the [enemy/wave scaling supplement](ENEMY_WAVE_SCALING.md). This page composes their **published** build-matched evidence with the unit-skill, orange-skill, status and attack-event references. It does not repeat the HP derivation or claim that installed game bytes were inspected again in Codex Cloud. `C` denotes configuration, `N` a bounded archived native branch, `O` an archived observation, `D` a guarded deduction, and `U` unresolved behavior. The [rule ledger](ENEMY_REWARD_RULES.json) preserves all 101 enemy rows, 15 CowStage rows, 15 Otherverse rows, source pointers and worked examples. The [interaction ledger](ENEMY_REWARD_INTERACTIONS.json) records 14 targeted relationships; omitted combinations remain unknown.

## Configured enemies versus runtime category

| Packaged field or combination | Rows | What it establishes |
|---|---:|---|
| `MonsterType=1` / `2` / `6` | 71 / 21 / 9 | Numeric configuration codes; `6` enters one inspected flying-damage branch, but names and codes alone do not prove target selection. |
| `MonsterRare=1` / `3` | 80 / 21 | No configured rarity-2 row. |
| Rarity 1, `isBoss=0` | 34 | Configured normal candidate; a runtime enhanced parent can still meet the elite damage predicate. |
| Rarity 1, `isBoss=1` | 46 | `ResolveFromConfig` promotes rarity 1 to runtime 3 when this flag is nonzero. |
| Rarity 3, `isBoss=1` | 21 | Positive configured rarity is retained by that resolver. |
| `isTower=1` | 45 | Configuration flag, not proof of spawn or a Castle-defense classification. |
| `BaseGold=0` / `BaseExp=0` | 45 / 51 | Base fields only; mode drops and terminal awards have separate paths. |

`MonsterRareUtility.ResolveFromConfig` (`0x5a2580`, token `0x06001248`) promotes rarity-1 boss-flagged rows to runtime rarity 3 and otherwise retains positive rarity. `IsBoss` (`0x5a2160`) tests runtime rarity `>=3`. The **Castle incoming-damage** elite predicate is broader: for a valid enemy, it accepts runtime rarity `>=2`, or a valid parent `MonsterEnhancementRuntime._isEnhanced` when rarity is lower. It does not directly read `SimpleEnemy.isBoss`. The Castle then selects one special defense pool: elite/boss before ranged (`SimpleEnemy.isRanged`), otherwise melee, in addition to general defense. This does not imply an enhancement HP coefficient or that every boss flag has spawned. [N: `mitigation.elite-predicate`, `mitigation.runtime-ranged-flag`, `mitigation.categories`; C/N: archived rarity sites in `ENEMY_WAVE_EVIDENCE.json`.]

`SimpleEnemy.ResolveIncomingDamageAmount` has a separate flying-type scale for positive non-transfer damage when runtime monster type is `4`, `5` or `6`; type `6` therefore qualifies **if that branch is reached**. Its later order includes `ModifyIncomingDamage`, conditional Death Gaze, positive-only minimum and frozen scaling. The inspected hit route also has conditional equipment, critical, status and boss-cap stages. None of this proves that type 6 is always targetable by a given ground-only skill or that a projectile graphic sets a runtime flying flag. A boss-flagged type-6 row may therefore participate in two **different damage directions**: elite Castle defense when it attacks, and flying scaling when it receives a qualifying hit. Their outputs are not one multiplier. [N: `HR02-02`, `HR02-03`, `mitigation.categories`; see [attack events](TARGETING_ATTACK_EVENTS.md).]

For a hypothetical valid rarity-1 enemy with an enhanced parent, 100 incoming Castle damage, 100 general-defense points, 100 elite-defense points and 200 ranged-defense points, the inspected helper selects elite and yields `100 × (1−100/200) × (1−100/200) = 25`. The ranged pool is ignored by precedence. This is a helper example, not a measured hit or a reward calculation. [N/D: `mitigation.elite-predicate`, `mitigation.categories`, `mitigation.points`.]

```mermaid
flowchart LR
  Config[MonsterConfig flags and type] --> Resolve[Runtime rarity / enemy state]
  Enhance[Parent enhancement state] --> Elite[Castle elite-or-boss predicate]
  Resolve --> Elite
  Elite --> Castle[Elite before ranged before melee Castle defense]
  Resolve --> Incoming[Incoming-hit flying and boss guards]
  Spawn[Selected mode, row and stagePower] --> Stats[Core runtime HP / Gold / EXP]
  Stats --> Mode[Mainline, CowStage or Otherverse transform]
  Mode --> Grant[Reward request or deferred coin]
  Grant --> Accept[AllowedGain and terminal write]
```

The arrows identify dependencies, not a universal call order. Enemy validity, parent state, actual mode, target route and reward occurrence are runtime inputs.

## Progression and mode boundaries

The established `MonsterHP` power-plus-exponential expression includes `baseHp × 2^floor(stagePower/80000)`; GoldDrop uses coefficient `0.26` and ExpDrop `0.25`, with float32 conversion **before** floor. `stagePower` is passed separately from `waveIndex`. The ordinary mainline path selects an active `MainLevelConfig` row, applies a positive `hpRate/100` to HP (nonpositive uses 1), and uses mode/unlock-filtered loop rows. There are 985 packaged level rows, including repeated IDs; all 585 loop rows have `hpRate=atkRate=100`. `MonsterGroup` and `LastMonsterGroup` are composition inputs, not a guaranteed enemy or boss spawn. [N/C: `ENEMY_WAVE_SCALING.md`, `ENEMY_WAVE_EVIDENCE.json`.]

`CowStage` has 15 configured rows. Its branch takes core stats, applies its own nonnegative HP and attack rates, then sets the core Gold and EXP fields to zero. Each row also has a `MonsterDrop` string; whether and how those drops are actually granted is separate. `OtherverseDungeonConfig` has 15 rows with boss ID, `PowRate`, monster group, `ShowReward`, `DropGroupId` and ticket fields. Its boss path uses `GetPowerStage` (`0x6f1280`) and calls `MonsterManager.GetRuntimeStats` directly; ordinary mainline `hpRate` is absent from that call. `GetEffectiveElementResist01` uses an upper `[0,1]` clamp when `_hasOtherverseFinalResistance` is set. The semicolon-separated `BossAttri` mapping and later boss setup are not fully known. Neither an Otherverse label nor a UI screenshot establishes the identity of a separate Rift or Treasure Realm mode. [N/C: prior scaling supplement; N: `rift.resistance-clamp`.]

## Base rewards, requests and accepted transactions

For the **successful configured formula branch**, with `x = max(1, stagePower)`:

```text
Gold_base = max(0, floor(float32(BaseGold + 0.26 × (x−1) × IncreaseGold)))
EXP_base  = max(0, floor(float32(BaseExp  + 0.25 × (x−1) × IncreaseExp)))
```

The two formulas return core per-enemy values, not wallet Gold or hero EXP. At stage power 2, enemy `99001` yields base Gold 75 and Castle EXP 75; configured boss `99009` yields 1,010 of each. At stage power 1,000,000, `99001` yields base Gold 780,074 and EXP 750,074 on that branch. These are calculations, not observed awards or proof that a displayed wave equals stage power. Parameter-lookup failure takes separate native fallbacks; see the existing numerical validator. [N/C/D: `ENEMY_WAVE_SCALING.md`, `ENEMY_WAVE_EVIDENCE.json`.]

```mermaid
flowchart LR
  Base[Core Gold / EXP from stagePower] --> Mode[Mode-specific stats and eligibility]
  Mode --> Transform[Gold buff, talent, treasure or other transforms: route-specific]
  Transform --> Immediate[Immediate Gold request to Backpack.Add]
  Transform --> Coin[CoinDrop pending Gold then flush]
  Mode --> CastleEXP[GrantExpRewards Castle EXP path]
  Immediate --> Gate[AddInternal / AllowedGain]
  Coin --> Gate2[Transform / AllowedGain / direct Gold dictionary write]
  CastleEXP --> Gate3[AllowedGain / CastleData.castleExp write]
  Gate --> Actual[Accepted transaction only]
  Gate2 --> Actual
  Gate3 --> Actual
```

The archived `SimpleEnemy.GrantGoldRewards` immediate route clamps its **requested** value to signed Int32 before `Backpack.Add` (`0x7297e0`), which forwards to `AddInternal` (`0x728880`). `CoinDrop.GrantAndRecycle` can instead accumulate pending Gold; `FlushPendingCoinGoldInternal` transforms, calls `AllowedGain` and writes the Gold dictionary directly, bypassing `Backpack.Add`. `GrantExpRewards` writes `CastleData.castleExp` from an `AllowedGain` return and requests deferred save. `BackpackManager.GetCount` (`0x729e60`) reads a balance, and later notifications or visuals are not award amounts. Stackable grants pass through `DemoDiamondLimit.AllowedGain` and `WarehouseData.AllowedGain`, with a demo-mode conditional limit of 100,000; no blanket cap is inferred for every mode or resource. [Archived supported-incomplete: `gold.immediate`, `gold.deferred`, `exp.pool`, `currency.acceptance`, `diamond.add-identity`, `balance-read-is-income`.]

The archived 60-second controlled observation in `ATLAS-005` contains **two successful deferred Gold batch commits**, resolving an earlier 30-second absence of observed commits (`gold.deferred-runtime`). Its initial pending amount and coin creation times were unknown; it is not a per-kill income ledger. The terminal reward findings' source file is intentionally absent from this public checkout; the immutable database preserves its source hash, logical locator and recorded narrow claim. Cloud validation can check that index and the published Atlas summary, not reopen the private trace. Do not count a base formula, wrapper input, Gold preview (`GetGoldRewardPreview`) or `ApplyGoldGainBuffToReward` output as accepted income. [O: `ATLAS-005`; archived boundaries above.]

The archived `HeroEquipStatResolver.GetEquipOnKillGoldBonus` (`0x532700`) copies a 32-bit bonus field from its resolver object to an output pointer. `HeroStatSystem.SyncOnKillGoldBonus` (`0x553130`) conditionally reads a nonnegative resolved field and caches it; `get_DebugOnKillGoldPctPoints` (`0x554680`) reads the cached debug field. This establishes **bonus state**, not a Gold award or an edge from that field to either terminal Gold path. The exact application to kill Gold remains unresolved. [N: `native-functions.json#/372`, `#/183`, `#/310`; supported-incomplete: `gold.immediate`.]

Configured Gold Siphon `100801` and EXP Aura `100901` each have three levels with raw 3,000/5,000/6,000 ms and 500/1,000/1,500 per-mille fields. Buff IDs `40001001`–`40001010` have `GoldGain` values 75–750 and 15-second configured duration. They are **candidates**, not a verified join to the terminal Gold or Castle EXP route. No direct Gold/EXP award path is established for the 98 catalogued orange effects; several (`20000431`, `20000437`, `20000491`, `20000498`, `20000499`, `20000506`) describe on-kill combat consequences, which do not themselves prove a currency award. Gold-related talents and treasures, Basic Attack Gold, Greedy Gift and CowStage kill rewards need their actual runtime caller, owner, amount and terminal acceptance traced before quantification. [C: `SkillConfig`, `BuffConfig`, orange catalogue; U: award link.]

## Diamonds, kills and attribution

The archived victory candidates distinguish `GrantMainlineVictoryDiamondReward` (`0x5ee8e0`), `SpawnOtherverseVictoryDiamondDrops` (`0x5f5540`), `OnVictoryDiamondArrived` (`0x5f1160`) and `GrantVictoryDiamondNow` (`0x5eee80`). The arrival wrapper passes count 1 to the latter; the requested count is not an accepted award. Item IDs for Gold and victory Diamonds are the strings `"1"` and `"2"`. A batch visual or `ShowDiamondGain` is not a transaction. The Otherverse route is **victory-specific** in the archived evidence; neither a living-boss Rift award nor a nonlethal reward-on-hit rule has been verified. `Photosynthesis` `201302` is a separate configured candidate. Treasure Realm terminal attribution and actual Rift mode identity are unresolved. [Archived: `currency.ids`, `diamond.add-identity`; U: `rift.nonlethal-diamonds`; `research/reward-evidence.json`.]

Kill-triggered skills and orange effects require their own kill and holder checks. An explicit summon `HeroUnit` damage owner, status source or critical hit does not prove who receives Gold, whether a kill reward fires, or whether an account transaction succeeds. Boss caps, status damage modifiers and Castle defense affect their respective hit routes; only a traced reward grant and terminal write can establish currency or EXP. The [interaction ledger](ENEMY_REWARD_INTERACTIONS.json) marks those joins unknown or supported incomplete where the archive does not close the edge. [N: `HR02-03`, `mitigation.categories`; incomplete: `summon.owner`, reward findings.]

Precise next evidence would identify a concrete mode ID, enemy lifetime and `stagePower`; trace post-stat enhancement setup and active spawn group; pair one kill or victory with immediate/deferred request, `AllowedGain` and terminal post-write delta; preserve pending-coin provenance across encounter changes; and test summon/status kill ownership separately. These are unresolved questions, **not** claims of live testing. No process, game binary, private save or capture was used for this Cloud pass.
