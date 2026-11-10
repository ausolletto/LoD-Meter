# Rift mission profit: accounting and validation

Phase 4 integration adds session isolation and recovery safeguards described in [CAPTURE_LIFECYCLE.md](CAPTURE_LIFECYCLE.md). New captures carry session/sequence identities; a journal represents one recording. Cross-session reward/boss events and new boss damage after settlement are rejected before accounting. Incomplete/recovered session metadata suppresses final Rift totals and comparisons. Native reward/expense/mission emitters remain disabled.

This change adds **Farming → Rift Profit** to the existing 0.6.1 desktop. It supports replay and authenticated event ingestion, per-mission history, boss and formation comparisons, exact Diamond transactions, and unavailable states. It does **not** install native income, expense or mission hooks. No 80-Diamond deduction is inferred.

## Accounting policy

`netDiamonds = gross Rift awards - actual Rift costs - other actual Diamond spending during the mission`. `missionNetBeforeOtherSpending` also exposes gross minus Rift costs so unrelated purchases can be reviewed separately. Gross never includes a balance increase inferred from HUD values, previews, drop spawning or an unrelated income source.

Mission rate divides the exact net by **wall mission duration**, including pauses. Preparation, reward-settlement delay and repeat-run gaps are reported separately in `longTerm`; that result requires continuous `repeatCycle` coverage across the whole elapsed interval. Failed and abandoned attempts remain in totals and time denominators. Completed missions counts successes. Average completion time uses successful runs; average net per mission includes all settled attempts. Boss rankings use net per **mission** minute and explicitly label that basis; they do not claim to identify the best boss including unknown overhead. Group comparisons retain native boss and formation IDs rather than matching display names.

Profit is unavailable until every included attempt has a start, end and settlement, positive duration, consistent evidence provenance, attributed transactions, and complete income, expenses, attribution, lifecycle and clock coverage. A transport loss or coverage gap invalidates that interval. Observed subtotals remain audit evidence, never presented as complete profit. Boss DPS and Castle survival require their own coverage. Boss DPS means observed actual boss HP loss divided by total mission duration, not an estimate of attack potential.

## Event contract (software validated; native publisher still disabled)

All new events have `kind`, globally unique nonempty `id`, nonnegative monotonic seconds `t`, `sessionId`, nonempty `basis`, and `evidence: "verified-native" | "synthetic"`. Those evidence fields are **publisher assertions**, not automatic proof: a production publisher may emit them only after the native verification gates below pass. Synthetic/native records cannot be mixed to obtain a verified mission result.

### `diamond_transaction`

- `transactionId`: stable identity shared by retransmissions/wrappers of the same committed transaction within a session. Same transaction ID with different payload is rejected. A fresh event ID alone does not identify a new award. Native cross-restart identity remains unresolved; begin a fresh recording/session on restart.
- `resource: "diamonds"`, `direction: "income" | "expense"`.
- `amount`: **decimal string**, actual nonnegative Int64 accepted amount. `status: "committed" | "rejected"`; rejected records must have amount `"0"`. A successful Boolean with no positive mutation is not a deduction.
- `purpose: "rift_reward" | "rift_cost" | "other"`. Income cannot be a Rift cost; expenses cannot be a Rift reward.
- Rift purposes require `missionId` and `attributionVerified: true`. Explicitly mission-associated other purchases also need verified attribution for final accounting. Otherwise an `other` expense during the unique half-open `[mission start, mission end)` interval is included separately as other spending. Boundary/delayed/preparation purchases need explicit attribution. Unknown mission IDs block session profit.
- `t` is the actual successful terminal transaction time. Preserve this time and payload on retransmission. Delayed mission rewards retain their original mission ID, even if another mission has begun. Transactions after declared settlement are rejected rather than silently altering a closed result.

`diamond_transaction` is the canonical **profit** ledger. Existing `reward` records remain the independent gross Farming ledger and are never added again into Rift accounting. A future publisher that mirrors an award to both views must reuse its proven identity and emit one record per ledger; neither ledger consumes the other's aggregates.

### `rift_mission`

- `missionId`, `phase: "prepare" | "start" | "end" | "settle"`.
- Optional `prepare` marks the start of preparation; required to calculate long-term efficiency.
- `start` requires actual `bossId` and `identityVerified: true`. Optional `bossName` is display-only. Optional `formationId` requires `formationVerified: true`; formation names never establish identity. Mission IDs should incorporate the recording session and validated native run identity.
- `end` requires `outcome: "success" | "failed" | "abandoned"`. Success requires `bossKilled: true` and a bounded `bossKillT`. Optional `castleAlive` is displayed only with Castle coverage. End is the verified gameplay outcome, not merely a panel opening.
- `settle` is an explicit post-outcome reward/expense attribution barrier. It must follow the end and only occur when no attributable delayed transactions remain. No timeout manufactures settlement. Phase identities are unique and immutable; overlapping mission combat intervals are rejected.

### `rift_coverage`

`missionId`, `from`, `to` (monotonic seconds; `0 <= from <= to <= t`), and Boolean `income`, `expenses`, `attribution`, `lifecycle`, `clock`. True intervals must continuously cover preparation/start through settlement. A false overlapping interval or recorded event loss blocks final profit. Optional `bossDamage` and `castle` provide independent complete coverage for those metrics. Optional `repeatCycle` asserts continuous observation of all attempts and their preparation/repeat overhead; gaps suppress long-term rates.

Coverage must be emitted before the mission's settlement record. No reward is evidence that all other reward/spending paths are covered. Existing accepted reward traces therefore leave Rift Profit unavailable.

Boss damage uses existing `damage` events with `actual: true`, `riftMissionId`, `targetVerified: true`, and `targetId` equal to the verified boss ID. A future publisher must retain validated session/target lifetime correlation. Existing unqualified DPS events never become boss damage automatically.

## Precision and compatibility

Native reward amounts can now be decimal Int64 strings with the existing actual/award identity contract. Exact totals use BigInt-backed decimal arithmetic and serialize as `rewardsExact`, `recordedTotalExact`, and `totalExact`. Aggregates may exceed a single Int64 without overflowing. Existing numeric reward records, including historical fractions, remain readable; unsafe numeric inputs are rejected because their original value cannot be recovered.

Legacy numeric snapshot fields remain numbers while safely representable, otherwise `null`; they never contain silently rounded cumulative integers. Rift amounts are always strings. Rift rates carry exact rational numerator/denominator strings plus a six-decimal display truncated toward zero. Existing Farming adds exact rate evidence and preserves safe numeric projections. Legacy rate fields now respect explicit resource unavailability.

Deferred Gold is still accepted **commit-time** income only. The preserved traces include the deferred terminal commit once, exclude pending additions/transform outputs as separate rewards, and exclude uncommitted tail pending state. Startup pending Gold does not establish rewards newly generated in the observation period. This PR does not infer mining, Demon Tower, or generation-time provenance.

## Static native investigation

Installed `GameAssembly.dll` SHA-256: `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`.

Installed metadata SHA-256: `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`.

Both matched the research build. Disk bytes were decoded in nonexecuted memory of a newly spawned helper process; the game was never attached. No game methods were invoked. Findings and instruction evidence are in `research/rift-profit/native-findings.json` and `native-offline.json`.

- `BackpackManager.TryConsume(String itemId, Int64 costCount) → Boolean`, RVA `0x72bd40`: for positive costs, compares spendable count, subtracts cost from the Int64 total, writes/removes the dictionary entry, marks dirty, and returns true. Nonpositive cost also returns true **without spending**. Failed availability returns false. A future observer must correlate actual successful mutation and resource, not count every true return or requested cost.
- `WaveSpawner.TryStartOtherverseDungeon`, `0x5f9700`, reads configured tickets, calls `BackpackManager.Has` at `0x5f9881`, and stores pending victory cost at `0x5f9be0`. This decoded entry method contains no direct `TryConsume` call. Indirect paths and complete entry behavior still need validation.
- `TrySettleOtherverseVictoryTicket`, `0x5f7e30`, requires the matching run ID, Otherverse mode, no Tower override, boss-dead state and Castle alive. It calls `TryConsume` at `0x5f7f2e` with the stored cost and item string **"2"**, resolved from metadata literal token `0xa000100b` at RVA `0x4156390`. Success is tested at `0x5f7f33`.
- Its settled flag prevents another deduction on a repeat success return and resets after failed consumption. Therefore the settlement method's true return is **not** itself a new expense. This path rejects a dead Castle, but it does not prove every failed/abandoned exit is free.
- `OnOtherverseBossDead` (`0x5f0fc0`) and defeat/replay methods are candidates for lifecycle correlation, not verified event emitters.

Extracted configuration has the following identifiers. Names are configuration labels, not yet verified live matches to the user's localized Rift screen:

| Family | Dungeon IDs | Boss IDs | Configured tickets |
| --- | --- | --- | ---: |
| Fallen Angel candidate | 6, 8, 9 | 9017 | 40 |
| Pirate King candidate | 10, 11, 12 | 9021, 9022, 9023 | 64 |
| Prime Demon candidate | 13, 14, 15 | 9024, 9025, 9026 | 80 |

These values are **not charged by the meter** and do not supersede actual transactions. The user's observed 80-Diamond completed-mission cost remains gameplay context. Static evidence suggests victory settlement rather than initial deduction; real cost/timing, failure/abandonment costs, source coverage and retry behavior remain live-validation gates.

## Validation and next live gates

The synthetic suite covers start/completion costs, zero-cost covered runs, success/failure/abandonment, repeats and overhead gaps, other spending, retries/conflicts/rejections, missing coverage, exact Int64/cumulative overflow, pause timing, restarts, delayed rewards, losses, target coverage and HTTP journal atomicity. Direct ingestion, HTTP state and deterministic replay agree.

Normalized accepted-event fixtures derived from the preserved 60s and 120s traces reproduce **157,283,059,888 / 297,082,199,440 Gold**, **63 / 105 Diamonds**, and **28,228,408 / 60,150,012 Castle EXP** respectively. Original trace hashes are pinned in `research/rift-profit/replay-results.json`; full original diagnostics and historical recordings remain local and unchanged. Normalized fixtures contain no game pointers or balance-derived income.

Before enabling production, a separately approved controlled diagnostic must verify live signatures/fields and capture terminal mutations, actual costs and run IDs through success, failure and abandonment; prove delayed reward settlement and caller attribution; cover other Diamond purchases; and reconcile accurate native transactions with independently usable gameplay evidence. Stop/attach must never be automatic while DPS capture is active. No new game attachment is authorized by these documents.

Run `npm test` for application/replay tests. `Desktop/build-desktop.ps1` builds a new directory, bundles the Node runtime and native binding, and runs offline desktop checks for preserved DPS, Farming, synthetic Rift profit and missing coverage. No existing portable installation is replaced. The research replay conversion script additionally requires the sibling preserved local investigation; published normalized fixtures make CI tests self-contained.
