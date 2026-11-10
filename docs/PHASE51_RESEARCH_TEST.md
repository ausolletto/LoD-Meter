# Phase 5.1 — prepared 60-second Windows research test

**Prepared, not executed. A new game attachment requires separate explicit user approval.** This package does not enable research telemetry from the normal WinForms Start button or `capture.mjs`. No production release is implied. No saves, game files, equipment, currency, targeting, arguments or return values are written.

## Package and exact commands

**For the storage-safe restart, use the fresh G: command in [PHASE51_STORAGE_RESTART.md](PHASE51_STORAGE_RESTART.md). The commands below describe the original, now-preserved incomplete session and must not be reused.**

Extract the Windows x64 research ZIP into a NEW folder. Open PowerShell in that folder. The following preparation command is disk-only: it verifies both game hashes and compiles, but does not evaluate, the research agent. It does not import Frida, inspect/stop another capture, create the output directory or attach.

```powershell
& '.\runtime\node.exe' '.\app\research\phase51\observe.mjs' --prepare --game-root 'E:\SteamLibrary\steamapps\common\Legend of Defenders' --output '.\Data\phase51-6f2b91a8-d356-4db0-8d94-2ab4939d0d51' --session '6f2b91a8-d356-4db0-8d94-2ab4939d0d51' --seconds 60 --max-events 150000
```

**Proposed attachment command — do not run until separately approved:**

```powershell
& '.\runtime\node.exe' '.\app\research\phase51\observe.mjs' --attach --acknowledge-research-only --game-root 'E:\SteamLibrary\steamapps\common\Legend of Defenders' --output '.\Data\phase51-6f2b91a8-d356-4db0-8d94-2ab4939d0d51' --session '6f2b91a8-d356-4db0-8d94-2ab4939d0d51' --seconds 60 --max-events 150000
```

The output folder must not exist. A rerun requires a NEW folder and NEW session UUID, followed by approval for that attachment. The acknowledgement flag is an explicit technical gate, not a substitute for user approval. No gameplay test has been performed while preparing this change.

The host checks the Phase 4 machine-wide observer lease, Windows process inventory, exact executable path, PID/creation identity, loaded module identity and file hashes. It refuses a competing observer or inaccessible inventory and never stops another capture. Keep the launching PowerShell process alive; parent identity is monitored. Use Ctrl+C or create the session-specific `capture-stop-<UUID>.request` inside this NEW output directory for a user-requested stop. Do not kill an unrelated process.

## Output and offline review

All mutable output is under `Data\phase51-6f2b91a8-d356-4db0-8d94-2ab4939d0d51`:

- `research-wire-<UUID>.ndjson`: original native messages, synchronously written and fsynced **before** semantic conversion, including rejected evidence and errors. This is evidence, not a Meter replay file.
- `capture-<UUID>.ndjson` and `journal-<UUID>.ndjson`: the same accepted normalized stream, with session/sequence identity, native evidence, existing HP-loss events, crit sidecars and accepted Gold. Both have Phase 4 `.session.json` manifests. Each accepted batch is durable before delivery acknowledgement.
- `live-status.json`, `capture-config.json`: isolated session status and authenticated local viewer details. Do not publish the token or private recordings.

After confirmed detachment, run this offline analysis with a NEW report filename:

```powershell
& '.\runtime\node.exe' '.\app\research\phase51\analyze.mjs' '.\Data\phase51-6f2b91a8-d356-4db0-8d94-2ab4939d0d51' '6f2b91a8-d356-4db0-8d94-2ab4939d0d51' '.\Data\phase51-6f2b91a8-d356-4db0-8d94-2ab4939d0d51\analysis.json'
```

Open `LoD Meter.exe` and use **Replay recording** on the capture journal to inspect Diagnostics. This does not attach. Crit and Gold source tables show verified observed subtotals; complete Gold income/minute/hour remain unavailable. The research host explicitly marks legacy `reward_gold` coverage unavailable too, so the existing Farming table cannot promote partial samples to complete income rates.

If interrupted, retain every original file. Use the packaged `app\recover.mjs SOURCE NEW_OUTPUT` procedure documented in Phase 4 to recover validated complete journal records into a NEW file. Recovery is incomplete by definition; it cannot reconstruct missing native messages or unresolved transactions. The native wire is retained separately for investigation and is never silently spliced into a recovered ledger.

## Build and live verification

Expected SHA-256:

| File | SHA-256 |
|---|---|
| `GameAssembly.dll` | `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069` |
| `Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat` | `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d` |

The attached PID/module paths are checked before observational code loads. Inside the verified process, the research bundle resolves exact IL2CPP method signatures, return types, static flags and RVAs; verifies the PreparedHit boxed fields (`target: IDamageable +16`, `source: HeroUnit +24`, `critical: Boolean +104`); and checks every method prefix plus **1,497 pinned instruction ranges** before installing any listener. Unboxed PreparedHit reads subtract the 16-byte header: target `+0`, source `+8`, crit `+88`.

`research/phase51/native-contract.json` contains every expected prefix and instruction byte. The research build also requires the exact preserved `live-agent.js` SHA-256; checked integration anchors fail if that file changes. The production file itself is never rewritten. Hashes establish on-disk build provenance, not a relocated RAM-image hash. Live byte checks cover the specified native ranges. Missing or conflicting signatures, layout, symbols, bytes, owner evidence or terminal markers fail closed.

## Exact additional hooks

These are **10 additional observational hooks** in the same verified session as the existing DPS/ownership/recovery/defense hooks. No second observer is attached. Existing hooks are the unchanged PR #10 source; the final startup manifest records the actual installed set. `S` means static; other methods are instance methods.

| Class.method | RVA | Expected signature | Purpose |
|---|---|---|---|
| `CombatDamagePipeline.Commit` | `0xcd60c0` | S `Single (CombatDamagePipeline.PreparedHit&)` | Observe explicit crit boolean and target/source; correlate only the normal call returning to `0x54174e`. |
| `BackpackManager.Add` | `0x7297e0` | `Int32 (String, Int32, System.Random, Boolean)` | Record wrapper occurrence and exact caller; never emit income from its request/return. |
| `BackpackManager.AddInternal` | `0x728880` | `Int32 (String, Int32, System.Random, Boolean, Boolean)` | Bind matching instance/item and wrapper return `0x729800` to terminal return `0x7289ed`. |
| `BackpackManager.AddStackableItem` | `0x729710` | `Int64 (String, Int64)` | Gold item `"1"`: actual accepted return, checked against its clamp. |
| `CoinGrantUtil.FlushPendingCoinGoldInternal` | `0x7c9e00` | S `Void ()` | Deferred scope; normal return, exact transform/clamp/commit marker required. |
| `CoinDrop.GrantAndRecycle` | `0x7c7a20` | `Void ()` | Pending-collection scope; diagnostic only, never income. |
| `WarehouseData.AllowedGain` | `0x629720` | S `Int64 (Int64, Int64)` | Current/request/accepted at exact stackable, deferred or pending caller sites. |
| `UIEventHandeler.CallGoldChangedEvent` | `0x68d500` | S `Void (Int64)` | Post-write total and timestamp only at return `0x7ca055`; total is not income. |
| `TalentRewardBonusRuntime.ApplyInboundGold` | `0xc8cc20` | S `Int64 (Int64, String)` | Deferred transform input/output at return `0x7c9faf`; multiplier output is not a second award. |
| `CowStageManager.TryStageCowCombatGold` | `0x6969d0` | S `Boolean (SimpleEnemy, Int32)` | Record raw request and handled/fallback result; neither proves currency acceptance. |

Primitive types above use their `System.` IL2CPP names. Full signatures are machine-readable in the contract and printed by `--prepare`.

## Correlation and accounting

**Crit:** the research bundle receives the existing exclusive HP-loss event, after nested same-target damage has been removed by the production calculation. It buffers that record until its enclosing PreparedHit returns. Only one HP entry, the exact normal return site, matching target/lifetime and nonconflicting owner evidence can produce one crit sidecar. Multiple entries, other routes, split/mechanic allocations, unsupported provenance and missing owner proof retain unknown coverage. Nested independent PreparedHits retain separate identities. The bridge never creates another damage event or infers crit from amount. Open scopes at stop preserve completed buffered HP records and mark the session incomplete.

**Immediate Gold:** accepted positive stackable returns are counted once per session-scoped native occurrence. Source classification requires the full matching Add→AddInternal→AddStackable chain. Add return `0x541dbd` identifies the kill-percent path; `0x542536` identifies the flat BA path; `0x57cb13` identifies immediate enemy kill Gold. These are source contexts, not proven reward recipients. All hero ownership stays null in this test. No attribution is inferred from kill-owner or proc counts. Rejected returns are retained in evidence and contribute no income.

**Deferred Gold:** normal flush return plus one exact clamp, one inbound transform and one matching post-write marker establish accepted currency. Require `old + accepted == post-write total` and `transform output == clamp request`. Preserve full Int64 strings. The marker's monotonic time is the observed commit boundary; generation time and per-drop/hero partition remain unresolved. Initial carry-in may predate capture. Pending collection additions are never summed as currency.

**Cow staging:** true means the native path handled/diverted the request, not that the currency balance increased. False means fallback, not rejection of a later award. Both results are retained separately. Any later observed terminal commit still counts once, but no stage-to-final-commit or per-hero link is invented. Thus Cow coverage remains incomplete until those identities are proven; zero Cow callbacks in an ordinary battle is inconclusive. No automatic game mode, equipment or formation change is part of this test.

IDs are observer occurrence identities, not established native transaction GUIDs. Diamond/Rift accounting remains independent; there is no automatic 80-Diamond deduction and no production reward/expense publisher activation.

## Bounds and acceptance

Recording is bounded to **60 seconds** with both agent and host duration controls. Startup, drain, detachment and cleanup retain Phase 4 timeouts; cleanup time is additional to the recording window. Limits: 150,000 transformed event deliveries, 25,000 native evidence occurrences (storage-restart build; original build used 10,000), 2,000 source events per batch, 10,000 queued delivery events, 64 native scope depth / buffered hits per frame, 4 MiB per native message and 128 MiB native wire. Repeated delivery counts toward the safety limit even though accounting deduplicates it. No automatic retry attachment occurs.

Technical success requires completed status, `complete:true`, confirmed cleanup/restoration, zero dropped/undelivered events, identical raw/journal bytes, replay-equivalent damage/reward/crit results and independent reconstruction of the same normalized records from the native wire. Analysis separately counts duplicate native deliveries and accepted Gold by terminal/wrapper path. Native ranges are rechecked after listeners detach. Any exception, ambiguity, mismatch, disk failure, overflow, process/parent exit, missing journal record, unresolved open native scope or unconfirmed cleanup makes the capture failed/incomplete. Known evidence remains recoverable; failure is never labeled successful.

Semantic success is separate: report supported crit count/denominator and critical HP loss; accepted Gold counts/totals by proven path; rejected returns; Cow handled/fallback counts; pending callbacks and all unknown source/ownership categories. Seeing no supported events is **inconclusive**, not proof of zero mechanics or full coverage. Other crit routes, complete Gold rates, generation-time partitions and Cow settlement ownership stay unavailable. A successful capture does not authorize production hook activation or another attachment.
