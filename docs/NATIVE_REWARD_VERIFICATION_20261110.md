# Native reward verification — 10 November 2026

Status: **static investigation complete for the first diagnostic test; native reward capture remains unverified and disabled. No new game attachment was made.**

The user reports all five 0.6.1 installation checks passed. Work is isolated in branch `research/native-reward-verification-20261110`, based exactly on PR #6 head `cec426ab1251384e00cfa39c59e31c0478aacf32`. The original workspace is not a Git checkout. The installed application is `C:/Users/theod/Desktop/LoD-Meter-0.6.1-win-x64`; its capture continued during this investigation. No application source, existing capture, game file, save, currency, inventory, targeting or production hook was edited. No merge or publication was performed.

## Build and evidence

Fresh disk SHA-256 values match both PR #6 and the existing research catalog:

| File | SHA-256 |
| --- | --- |
| GameAssembly.dll | `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069` |
| global-metadata.dat | `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d` |

The existing `research/reward-terminal-20261110` investigation was changing during review. A frozen copy of its disassembly and targeted symbols was placed in `research/native-reward-verification/`; it is not represented as a new live observation. Its scripts were read, not executed. The new `verify-offline.mjs` independently checked all 2,427 stored instruction byte sequences across 21 functions against the installed DLL, relative branch targets, metadata names/tokens, native function pointers, signature type anchors and currency string literals. The helper-process absolute addresses in the old `asm` text are not game addresses: use `rva` and verified `target` fields only.

`offline-verification.json` records source hashes, method signatures and checks. Currency literal `"1"` is used by the Gold drop initializer; `"2"` is passed by `GrantVictoryDiamondNow`. Both were also resolved directly from metadata usage slots, rather than inferred from UI labels.

## Findings and their limits

| Resource/path | Static evidence | Accepted amount candidate and remaining gate |
| --- | --- | --- |
| Diamonds | `GrantVictoryDiamondNow` calls `BackpackManager.Add` at `0x7297e0`, which forwards to `AddInternal` at `0x728880`. The stackable branch calls `AddStackableItem` at `0x729710`. | `AddStackableItem(String itemId, Int64 addCount) -> Int64` returns the accepted increment after the dictionary setter returns. Requested counts and the wrapper's 32-bit return are not the preferred terminal measurement. Live success/rejection and once-only behavior remain untested. |
| Balance lookup | `0x729e60` resolves to `BackpackManager.GetCount(String) -> Int64`. | It is not an award sink. Do not hook it to count income. |
| Direct Gold | `GrantGoldRewards` can call `Add` at `0x57cb0e` with a count capped to Int32 maximum. It also creates deferred CoinDrops. | The shared stackable sink covers this branch, not every Gold award. Never count a preview or drop creation. |
| Deferred/batched Gold | `CoinDrop.GrantAndRecycle` (`0x7c7a20`) accumulates pending Gold. `CoinGrantUtil.FlushPendingCoinGoldInternal` (`0x7c9e00`) obtains the warehouse map, calls `AllowedGain` at `0x7c9fff`, writes the new count at `0x7ca034`, then calls `CallGoldChangedEvent` at `0x7ca050`. | This path bypasses `BackpackManager.Add`/`AddStackableItem`. Record the clamp return, successful commit-path marker and normal enclosing return as diagnostic evidence. Resolve retry/rollback behavior before emission. This batch may combine multiple drops; a batch ID is not a per-drop ID. |
| EXP | `GrantExpRewards` (`0x57c100`) calls `SaveManager.get_Castle`; `CastleData.castleExp` is Int64 at `+0x18`. It calls `WarehouseData.AllowedGain` at `0x57c462`, stores the result plus prior EXP at `0x57c46e`, then calls `CallExpChangedEvent` at `0x57c484`. | This inspected path awards castle EXP, not a sum of hero EXP. Candidate increment is the Int64 clamp return, correlated with the specific following write path. Global EXP coverage and the intended Farming EXP scope still need validation. |

`WarehouseData.AllowedGain(Int64 current, Int64 requested) -> Int64` rejects negative current/nonpositive request and computes remaining Int64 capacity before calling helper `0x23e29c0`. `DemoDiamondLimit.AllowedGain` adds a demo-specific branch with constant 100000. The helper's exact saturation and demo conditions still need complete resolution and controlled evidence. Do not force caps by changing game data.

**No actual gameplay reward amounts or native transaction IDs were observed in this session.** The inspected signatures do not supply a native transaction ID. The diagnostic assigns a session UUID plus monotonically increasing occurrence counter to one terminal call or enclosing batch. This is collector identity, not proof of native retry identity. Repeated delivery can reuse it; repeated native invocations must not be collapsed solely by amount, time or object pointer. Production deduplication and deferred pooled-drop provenance remain blocked on trace evidence. Source categories stay `unknown`; Otherverse naming does not establish Rift mode.

## Concrete first attachment proposal — approval required

Prepared files: `research/native-reward-verification/observe.mjs` and `diagnostic-agent.js`. Neither was run with attachment enabled. Plain invocation of the host prints a no-attach message and exits. Explicit user approval is required before using `--attach`; a command-line flag is not consent.

Scope: **one 60-second ordinary-combat diagnostic session**, on a disposable test profile selected and operated by the user, after they finish the existing recording normally. The runner refuses to proceed when a `node.exe` capture host running `capture.mjs` is present. It does not stop that host or send anything to the meter server. Recheck the capture state immediately before running; do not start a second capture during the test. Select the current game PID explicitly, never reuse the PID seen earlier without checking it.

Exactly six function-entry/return interceptor sites are proposed:

| Function | RVA | Purpose |
| --- | --- | --- |
| BackpackManager.AddStackableItem | `0x729710` | Log only item IDs 1/2, requested and returned Int64 amounts. |
| SimpleEnemy.GrantExpRewards | `0x57c100` | Per-thread EXP scope and normal-return marker. |
| CoinGrantUtil.FlushPendingCoinGoldInternal | `0x7c9e00` | Per-thread Gold batch scope and normal-return marker. |
| WarehouseData.AllowedGain | `0x629720` | Capture current/requested/returned values only with exact return addresses `0x57c467` or `0x7ca004` inside the matching scope. |
| UIEventHandeler.CallExpChangedEvent | `0x68d1d0` | Post-write control-flow marker only at return address `0x57c489`. Total is reconciliation evidence, never income. |
| UIEventHandeler.CallGoldChangedEvent | `0x68d500` | Post-write control-flow marker only at return address `0x7ca055`. Total is reconciliation evidence, never income. |

The two changed-event methods do not independently establish an award. For a scoped candidate require exactly one matched clamp return, its post-write marker with `postCommitTotal == current + accepted` using BigInt, and normal enclosing return. Missing/duplicate markers, mismatched totals, nonpositive accepted values or unexpected nesting remain unverified. Do not convert these raw observations into `reward` events.

Preflight rechecks both full disk hashes and all six live function prefixes before installing any listener. A mismatching prefix (including another observer at those sites) aborts without replacing it. The agent makes no game-method calls, writes no gameplay fields, and does not alter arguments or returns. Frida interceptors themselves instrument executable memory; this is why the user's explicit attachment approval is required. QueryPerformanceCounter/Frequency are OS clock calls only. Signed 64-bit values are decimal strings; no lossy Number conversion occurs.

Output goes exclusively to a newly created `diagnostic-<uuid>.ndjson` in this isolated research directory, with build and agent hashes, thread/caller, monotonic QPC entry/exit ticks, host receive time and occurrence IDs. No `reward`, `capability`, `actual:true` or source-verification events are emitted. No endpoint, historical recording or current capture transport is reused.

Limits: 60-second agent timer, 65-second host fallback, maximum 10,000 emitted diagnostic rows; Ctrl+C, observer errors, process exit or limit stop only this observer's listeners/session. A stall/crash or any meter/game instability ends the test and blocks further attachment. Prefix checks and mock tests do not prove live safety or coexistence. Live testing has not occurred.

## Controlled test matrix (all pending)

| Test | Manual scenario and evidence | Pass requirement |
| --- | --- | --- |
| C1 ordinary combat | One short normal-combat interval, user notes reward report before/after; await deferred coins. | Accepted terminal/batch amounts reconcile, no duplicate wrapper counts, EXP pool is confirmed. |
| C2 deferred Gold | Observe drops arriving in batches and across a natural encounter transition. | One accepted commit per batch; no spawning/visual income; mixed-source batch remains unknown. |
| C3 Diamonds | Natural successful Diamond grant and another normal reward source. | Resource ID 2, positive terminal return, rejected/zero calls excluded. |
| C4 exclusions | Inspect previews, then ordinary user-controlled spending on a disposable profile only if separately agreed. No forced save loads, currency changes or rejection injection. | No spending, previews or UI-only income; clamp/rejection cases remain pending unless naturally observed. |
| C5 Rift living boss | Separate later approval/session: same boss and duration, minimal vs normal damage, before/after victory, Photosynthesis off/on and one/two copies where user chooses. Stop before killing for non-lethal trials. | Actual mode/boss IDs and accepted commit reasons distinguish attacks/time/victory. Current six-hook scope cannot prove source attribution. |
| C6 Treasure Realm | Separate later session with user-confirmed mode, pending drops drained or tracked. | Terminal totals reconcile and mode provenance is independently established. |
| C7 lifecycle | Later pause/resume, transition, detach/restart and new recording tests. | Authoritative pause evidence and coverage gaps; no IDs shared across recording/restart sessions. |
| C8 eventual integration | Only after all applicable gates pass, review optional production emitter patch. | Raw terminal sums equal live Farming and replay; missing resources remain Unavailable; lossless boundary tests pass. |

No save/profile is created, copied into the game, reset or modified by this work. Profile selection and gameplay remain with the user. Lack of a disposable test profile keeps the gameplay test pending; it does not authorize using the active save implicitly. Each additional attachment or broadened hook set requires approval under this task's instruction.

## Validation performed

- PR #6 application suite: **70 passed, 0 failed** in the isolated checkout.
- Disk verifier: **21 functions / 2,427 instructions passed**; a further metadata-resolved Gold notification signature and byte prefix are recorded.
- Diagnostic mock suite: **4 passed** (all-prefix fail-closed behavior, exact six hooks, Int64 fidelity, nested thread-scoped correlation, unrelated-call exclusion and listener cleanup). These are synthetic, not game tests.
- Host/agent syntax checked; host's default no-attach behavior checked.
- `preservation.json` records hashes for 19 protected application/capture files. Recording hashes cover fixed-length existing prefixes and allow append-only growth. Baseline was taken during this read-only investigation; it is not a backup or a claim about earlier sessions.
- Runtime transactions observed: **0**. Native reward emitters remain **disabled**. No production source changes or historical recording rewrites.
