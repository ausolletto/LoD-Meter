> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Enemy and wave scaling — Steam build 26540892

This supplement uses the immutable [knowledgebase](../KNOWLEDGEBASE_GUIDE.md) named by [CURRENT_BUILD.json](../CURRENT_BUILD.json), the existing archived native findings, and read-only decoding of the installed build's GameAssembly and metadata bytes. The [compact evidence ledger](ENEMY_WAVE_EVIDENCE.json) records 29 exact native instruction sites with their original bytes, plus configuration-row locators. The assembly, metadata and database SHA-256 values are respectively `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`, `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`, and `3459a8c7b34a31b2951ddf5ffbc69be30407abfbf6abf6ee59d93780f06dbc54`. No game process, save or recording was read or changed for this supplement. `N` means native branch verified against those bytes, `C` means packaged configuration, and `D` means a calculation from verified inputs. A formula-level prediction is not a measured spawned enemy.

## Runtime stage and HP

```mermaid
flowchart LR
  S[SpawnOneMonster: stagePower, separate waveIndex] --> M[GetRuntimeStatsWithCurrentLevelModifiers]
  M --> R[MonsterManager.GetRuntimeStats]
  R --> H[GetMonsterHp: MonsterHP expression]
  H --> P[float32 HP]
  P --> L{Current mode and level}
  L -->|mainline level row| A[HP × hpRate/100 when positive]
  L -->|CowStage| B[HP × max(0,HPRate)/100; Gold/EXP zero]
  L -->|Otherverse boss direct route| C[No mainline hpRate in this call]
```

`WaveSpawner.SpawnOneMonster` (`0x5f4340`) passes `stagePower` to `WaveSpawner.GetRuntimeStatsWithCurrentLevelModifiers` (`0x5ed910`); its separate `waveIndex` argument is not the HP formula's `x`. That method clamps stage power to at least 1 and calls `MonsterManager.GetRuntimeStats` (`0x6ecc80`). The latter passes the `MonsterConfig` HP fields to `FomulaManager.GetMonsterHp` (`0x6bb0c0`, metadata token `0x06001d4b`). [N]

For `x > 1`, `GetMonsterHp` first asks `TryEvaluateTableFormula` (`0x6bc3d0`) to evaluate `FomulaConfig.Id=MonsterHP` with `x`, `Monster.baseHp` and `Monster.IncreaseHp`. Its configured expression and parameters give: [N for selected route; C for expression; D for substitution]

```text
HP_config(x, m) = 0.30 × (0.55 × x − 1)^1.27 × m.IncreaseHp
                + m.baseHp × 2^floor(x / 80000)
```

The native success path clamps the result to at least 1 and returns float32. For `x <= 1`, it returns `max(1,baseHp)` instead of evaluating the expression (whose power base would be negative at `x=1`). If table evaluation fails, a separate native fallback uses the configured A parameter in a linear formula: `max(1, float32(baseHp + (max(1,x)−1) × A × IncreaseHp))`. The fallback is not evidence that it occurred for the high-wave examples. The exponential term changes at every multiple of 80,000; it is additive to the power term, not a multiplier on all HP. [N]

After `MonsterManager`, the ordinary mainline path applies a **positive** `MainLevelConfig.hpRate/100` in float32; nonpositive rates use 1. This path requires a current level row and excludes the Otherverse, Tower and CowStage flags. `CowStageConfig.HPRate` instead supplies `max(0,HPRate)/100` and sets the resulting Gold and EXP fields to zero; its attack rate is handled separately. `OtherverseManager.TryGetBossRuntimeStats` (`0x6f19f0`) calls `MonsterManager.GetRuntimeStats` directly with a derived power stage, so the ordinary mainline level rate is not in that call. Other runtime HP mutations after these methods are not ruled out. [N; C: `MainLevelConfig`, `CowStageConfig`]

### High-wave claim check

Both enemies below have `MonsterRare=1`, `isBoss=0`, `MonsterType=1`. `99001` has `(baseHp,IncreaseHp)=(10,15)` and `99004` has `(100,45)`. The table applies the configured HP expression at **stage power equal to the claimed wave**, then rounds its result to float32. It assumes a 100% level HP rate and no later mutation. The displayed claims have only two or three significant digits. [C/D]

| Stage power `x` | `99001` Goblin Militia, predicted HP | Reported | `99004` Goblin Chariot, predicted HP | Reported |
|---:|---:|---:|---:|---:|
| 1,000,000 | 87,836,432 | 88 million | 263,796,016 | 264 million |
| 2,000,000 | 547,273,472 | 547 million | 3,990,630,656 | 4.0 billion |
| 3,000,000 | 1,374,743,822,336 | 1.4 trillion | 13,744,958,603,264 | 13.7 trillion |
| 4,000,000 | 11,258,999,068,426,240 | 11.3 quadrillion | 112,589,990,684,262,400 | 113 quadrillion |

All eight claims are consistent at their stated display precision. They do **not** verify that the screenshot's displayed wave equals `stagePower`, which level row was active, or that the displayed HP was measured before other modifiers. At the 79,999/80,000 boundary the exponential term changes from `baseHp` to `2×baseHp`; the power term also changes smoothly. At very high `x`, float32 overflow and integer stage boundaries need separate checking; no uncapped high-wave guarantee follows from this expression. Run `node research/mechanics-atlas/validate_enemy_wave_scaling.mjs` to regenerate the numerical checks.

## Per-kill Gold and Castle EXP

`MonsterManager.GetRuntimeStats` calls `FomulaManager.GetGoldDrop` (`0x6ba690`, token `0x06001d4e`) and `GetExpDrop` (`0x6ba4f0`, token `0x06001d4f`) with `BaseGold/IncreaseGold` and `BaseExp/IncreaseExp` respectively. The `FomulaConfig` rows are `GoldDrop` A=26, D=0 and `ExpDrop` A=25, D=0; `TryGetParams` (`0x6bc500`) converts their written `A/100` terms to ratios. The successful parameter branch computes in double, casts the **sum** to float32, floors it, converts to signed 32-bit integer and clamps negative results to zero. If parameter lookup fails, native code takes a separate base-value fallback. [N/C]

```text
Gold_base(x,m) = max(0, floor(float32(m.BaseGold + 0.26 × (max(1,x)−1) × m.IncreaseGold)))
EXP_base(x,m)  = max(0, floor(float32(m.BaseExp  + 0.25 × (max(1,x)−1) × m.IncreaseExp)))
```

Thus `0.26` is a **GoldDrop configuration parameter**, not a discovered difficulty modifier; `0.25` belongs to Castle EXP. The proposed `round(...)` is not the native successful branch. At stage 2, militia Gold is `floor(float32(75+0.26×3))=75`, while nearest rounding would give 76. Chariot Gold is `floor(100+0.26×4)=101`. At stage 1,000,000 the same route predicts militia Gold 780,074, militia EXP 750,074, chariot Gold 1,040,098 and chariot EXP 1,000,099. Float32 conversion before floor matters at large values; a pure double calculation can differ by an integer. [N/D]

| Configured enemy ID | Identifying name | `MonsterType` | `MonsterRare` / `isBoss` | `baseHp` / `IncreaseHp` | `BaseGold` / `IncreaseGold` | `BaseExp` / `IncreaseExp` |
|---:|---|---:|---:|---:|---:|---:|
| 99001 | Goblin Militia | 1 | 1 / 0 | 10 / 15 | 75 / 3 | 75 / 3 |
| 99004 | Goblin Chariot | 1 | 1 / 0 | 100 / 45 | 100 / 4 | 100 / 4 |
| 99006 | Goblin Airship | 6 | 1 / 0 | 20 / 22 | 85 / 3 | 85 / 3 |
| 97004 | Fallen Angel | 6 | 1 / 0 | 10 / 7 | 100 / 4 | 100 / 4 |
| 99009 | Shaman boss | 2 | 3 / 1 | 300 / 450 | 1,000 / 40 | 1,000 / 40 |
| 97010 | Demon Lord boss | 1 | 3 / 1 | 400 / 450 | 1,000 / 40 | 1,000 / 40 |

The screenshot's growth groups 3, 4 and 40 agree with these `IncreaseGold` rows. A label such as “Prime Demon” is not uniquely mapped to `MonsterConfig` by the supplied claim; ID `97010` is shown as a configured boss example, not an asserted identity for that screenshot. The actual wallet/EXP gain is downstream: `SimpleEnemy.GrantGoldRewards` has an immediate `Backpack.Add` route, coins can settle as deferred Gold, and `GrantExpRewards` writes Castle EXP through `AllowedGain`. Existing ledger entries `gold.immediate`, `gold.deferred`, `gold.deferred-runtime` and `exp.pool` describe the boundaries. Equipped effects, talents, treasures, mode-specific reward transforms and deferred-batch state must be established before equating `Gold_base` to credited currency. [C/N, existing confidence 4/5 for incomplete reward paths]

## Classification, waves and modes

`MonsterRareUtility.ResolveFromConfig` (`0x5a2580`, token `0x06001248`) promotes configured rarity 1 to runtime rarity 3 when `isBoss` is nonzero; otherwise a positive configured rarity is kept. `MonsterRareUtility.IsBoss` (`0x5a2160`, token `0x0600124b`) returns `runtimeRare >= 3`. The 101 `MonsterConfig` rows comprise 34 rarity-1 nonboss rows, 46 rarity-1 boss-flagged rows and 21 rarity-3 boss-flagged rows; there is no configured rarity 2. This is not the full damage-mitigation elite predicate: the existing `mitigation.elite-predicate` also checks runtime parent `MonsterEnhancementRuntime._isEnhanced`. `MonsterType` codes 1, 2 and 6 are retained as numeric codes; type 6 is used by the Airship and Fallen Angel examples, but the code itself should not be relabeled solely from their names. [N/C]

`MainLevelConfig` has 985 packaged rows: 400 `isLoop=0` rows (IDs 1–400) and 585 `isLoop=1` rows (IDs 301–700, with repeated IDs). Every fifth configured ID in those rows can carry `LastMonsterGroup`, but the row field alone does not prove a boss actually spawned. The ordinary spawner uses `GetActiveMainLevelRows` (`0x5ebe20`) and `TryGetLoopStageId` (`0x5f79b0`) to map progression to a selected row. The latter searches an active row for an in-range stage and uses modulo over an active loop-list when stage exceeds the last active ID; the exact active-list contents depend on runtime mode/unlock filters. `MonsterGroup`/`LastMonsterGroup` and `MonsterGroupConfig` supply composition inputs, and `EnemyWaveSpawnerManager.GetSpawnsForStage` (`0x6a79a0`) is a further selection boundary. Duplicate IDs and mode filters prevent a unique high-wave composition from config alone. [N/C; exact high-wave composition unresolved]

`FomulaConfig.MonsterCount` is a logarithmic configured count expression; native `FomulaManager.GetMonsterCount` (`0x6bad30`) clamps its successful result to 1–4. `StrongMonsterNum` and `WaveTime` have separate configured expressions and native methods (`0x6bb720`, `0x6bbb80`). Their use for a particular spawn remains conditional on callers; none is an HP multiplier. Normal mainline level rows vary `hpRate` and `atkRate` below 100 early on, while all 585 packaged `isLoop=1` rows have both at 100. [N/C]

`OtherverseDungeonConfig` has 15 rows with `Boss`, `PowRate`, `MonsterGroup`, `BossTime`, `BossAttri`, reward and ticket fields. `OtherverseManager.GetPowerStage` (`0x6f1280`, token `0x06001f91`) computes `min(INT32_MAX, max(1, round_to_nearest_even(PowRate)) + max(0, offset))`; `TryGetBossRuntimeStats` (`0x6f19f0`, token `0x06001f92`) passes that power stage to `MonsterManager.GetRuntimeStats` and separately derives final boss resistance. `CowStage` instead uses the same core stats then its own HP/attack rates and zero Gold/EXP. The database's “Rift” labels refer to an Otherverse resistance finding but also flag unresolved mode-name and reward claims. Until the screenshot's Rift mode ID and route are established, these Otherverse rules must not be generalized to every use of “Rift.” [N/C; `rift.resistance-clamp`, `rift.nonlethal-diamonds`]

## Remaining precise gaps

1. **Screenshot identity:** enemy numeric ID, mode ID, `stagePower`, selected `MainLevelConfig` row and whether displayed HP is initial runtime HP. These inputs distinguish formula agreement from an exact spawned-HP match.
2. **Post-stat mutations:** `SimpleEnemy.InitFromMonster` and any `MonsterEnhancementRuntime`/boss setup changes to max HP after `GetRuntimeStats`; a flagged elite does not by itself establish an HP coefficient.
3. **Wave composition:** active-list filtering in `GetActiveMainLevelRows`, duplicate loop-row selection and the final `GetSpawnsForStage` output for a concrete stage/mode. The configured fifth-wave boss list is an input, not a spawn guarantee.
4. **Credited reward:** the actual `GrantGoldRewards`/coin/`GrantExpRewards` route, runtime reward modifiers, `AllowedGain`, and deferred pending balance for the same kill. `Gold_base` and `EXP_base` alone cannot reproduce wallet changes.
5. **High-stage range:** parser success, float32 infinity handling and any int32 stage overflow above the tested range. No cap or continued finite HP is inferred.

Source locators for replication: immutable SQLite `config_rows` keys `FomulaConfig/MonsterHP`, `GoldDrop`, `ExpDrop`, `MonsterConfig/<numeric ID>`, `MainLevelConfig` and `OtherverseDungeonConfig`; `native_methods` contains build-matched entries for `OtherverseManager.GetPowerStage` and `TryGetBossRuntimeStats`. The other listed method RVAs and metadata tokens were resolved and decoded from the exact installed assembly/metadata hashes above; method-level statements refer only to the cited branch and are not claims of a live observation. Existing mechanic slugs cited above retain their source hashes and original evidence pointers in `mechanic_evidence`.
