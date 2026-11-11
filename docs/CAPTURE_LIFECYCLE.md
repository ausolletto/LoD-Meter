# Phase 4: capture lifecycle and journal recovery

Integration parent: PR #8, feature/rift-mission-profit, 4212d33fc203a1c8289d73a6eeb8408206e74b95. This branch preserves the existing WinForms application and native observation scripts. It does not enable production reward, Diamond expense, or Rift lifecycle hooks. No fixed mission cost is inferred.

## Session outcomes

Each new collector owns a UUID, raw file, delivery journal, manifests and stop request. It creates fresh files; a process restart creates a fresh recording rather than appending to a previous capture. The host has one bounded startup/cleanup path and does not reuse an arbitrary running viewer.

| Status | Meaning |
| --- | --- |
| starting / recording | In progress; not a claim of completeness. If the collector crashes, these remain incomplete on replay. |
| completed | A requested bounded observation ended, the agent acknowledged stop, owned scripts/session were unloaded/detached, and all retained events were delivered. |
| stopped_by_user | The same completion requirements, following an explicit stop instead of elapsed duration. |
| incomplete | Interrupted game/session, reported event loss, backlog, undelivered events, forced desktop termination or unconfirmed cleanup. Retained evidence remains usable. |
| fatal | Agent/startup/verification/journal failure. No successful capture is claimed; any validated retained prefix can be recovered. |

The manifest's complete flag is independent of having a readable file. A positive flag also requires a terminal successful status, matching session identity and the expected final sequence count. Damaged or missing metadata cannot make a sequenced capture complete. Historical schema-1 files remain readable; their recorded errors now suppress completeness. Historical files without failure metadata retain their old accounting and must not be treated as independent proof of full native coverage.

Startup has a 15-second overall deadline. Native/API cleanup steps have five-second deadlines. Delivery requests time out and retry immutable batches; final draining is bounded. A 100,000-event backlog requests immediate shutdown rather than leaving the host waiting. Agent errors, lost-event markers and unexpected detach propagate to the manifest. Startup errors after partial hook installation still attempt stop, unload and detach. Repeated run/stop calls do not create another session or detach twice.

The desktop waits up to 60 seconds for its own collector, then may terminate only the Process object it launched. It never enumerates processes to kill them or terminates a process tree. Forced termination marks that owned UUID incomplete. Closing the application does not send the old global stop filename; stop requests are checked during startup too. Final displayed totals come from replaying the owned recording, not a stale last HTTP poll. Desktop-launched collectors also bind to the parent's process identity: exit, PID reuse or inaccessible ownership causes an incomplete stop on the monitor, instead of silently leaving an orphan collector. Standalone CLI collectors have no desktop owner.

## Durable accounting and identity

New captured events preserve sourceEventId and receive sessionId, captureSequence and a session-prefixed id. Sequences start at one. Re-delivery of an identical event retains its sequence; a conflicting payload, missing sequence, reused ID or foreign session is rejected before accounting changes. Semantic duplicates such as repeat enemy deaths still reserve their transport identity. Enemy lifetimes are scoped by a single-session meter; two separate recordings can reuse native pointers/lifetime strings without suppressing each other's kills.

A journal/meter represents one recording. Mixed explicit sessions are rejected, never silently combined. This deliberately does not invent a cross-session DPS denominator. Unscoped historical events remain readable; new sequenced recordings cannot mix them in. Rift mission/transaction identities remain scoped to their recording. Foreign-session rewards/boss damage are rejected; even same-session new boss damage cannot alter a settled mission. Identical retransmissions remain idempotent. Rift IDs cannot collide with combat IDs. Large historical fractional reward projections return null when a Number conversion would lose the exact value; Int64 amounts and aggregate strings remain exact.

The collector durably writes raw events before delivery. The authenticated viewer preflights the full batch, writes complete NDJSON records, fsyncs, then updates accounting before returning success. Any write/fsync failure poisons that writer and prevents further acknowledgements. Partial bytes are preserved. A writer lease excludes another cooperating writer and is never automatically deleted after a crash. Unexpected outside size/file-identity changes also stop writes.

Default journal mode is new and refuses an existing file. Explicit resume scans all complete records and rebuilds deduplication/accounting before listening. It refuses malformed UTF-8/JSON, invalid events, sequence holes, mixed sessions or an unterminated tail. Completed recordings are sealed against new events; identical old batches may be retried. Raw and delivery journals may contain different numbers of duplicate transport records, but their accepted accounting is identical.

## Non-destructive recovery

Offline recovery does not import Frida, attach, change game state or alter the original capture:

```powershell
& '.\runtime\node.exe' '.\app\recover.mjs' 'D:\Captures\original.ndjson' 'D:\Captures\recovered-NEW.ndjson'
& '.\runtime\node.exe' '.\app\replay.mjs' 'D:\Captures\recovered-NEW.ndjson'
```

Use actual file paths and a destination that does not exist. The tool refuses a live writer lease. An inaccessible or ambiguous lease must be inspected manually; it is not automatically removed, including when a PID may have been reused.

Only the consecutive, validated, newline-terminated prefix is copied byte-for-byte. At the first invalid record the tool stops accepting records; it never splices later records over a hole. The report contains the source SHA-256, recovered/unrecovered byte counts, event counts and first problem. The original retains every unparsed byte. A recovery manifest is written before output so an interrupted recovery cannot masquerade as complete. Recovered sessions stay incomplete, even if all currently present bytes parse: absent native events cannot be reconstructed. Exact unknown totals are not invented.

For a clean journal with no active/stale writer lease, an explicitly resumed **offline** viewer can be started with:

```powershell
$env:LOD_JOURNAL='D:\Captures\recovered-NEW.ndjson'
$env:LOD_JOURNAL_MODE='resume'
& '.\runtime\node.exe' '.\app\server.mjs'
```

This rehydrates the existing session; it does not resume game observation or clear an incomplete report. The WinForms Replay recording button needs no browser and can open the same recovered file directly. Prefer this for simply reviewing evidence.

## Attachment safeguards and limits

Before attachment the host acquires a cooperative exclusive loopback lease on port 39617, inventories Windows processes and loaded modules, and requires exactly one accessible game PID with executable path and creation time. It checks known competing collector/observer commands and existing Frida instrumentation modules. Uninspectable potential observers or inaccessible identity fail closed; no competing process is stopped automatically.

The host attaches to that PID, never by name. It first loads a verification-only bootstrap using Frida's [Process/module identity API](https://frida.re/docs/javascript-api/). That script has no Interceptor hooks, NativeFunction calls or memory writes. The host compares PID, creation identity, architecture, executable and GameAssembly path/base/size, then hashes the attached module's on-disk DLL and the verified executable root's metadata against the unchanged research hashes. Only after those checks can it load/start the preserved DPS agent. The five-second monitor checks process/module identity and verified-file metadata; native session-detach notification also ends capture. Restart or mismatch never causes automatic reattachment.

This verifies loaded-module **file provenance and on-disk hashes**, not a byte-for-byte relocated RAM-image hash or the absence of every possible third-party injector. The lease covers cooperating versions; legacy/unknown observers can evade command/module inventory. These limits require manual preflight and approved local testing. Cleanup confirmed means successful API acknowledgements, not independently measured restoration of every native instruction byte. Uncertain native cleanup keeps the lease until the collector exits and remains incomplete.

## Bounded Windows test — separate approval required

No game attachment is authorized by this document or performed by offline tests. First extract the test ZIP into a new directory, preserve the installed 0.6.1 package, and run its --self-test or Replay recording button. Confirm the normal DPS/Farming tabs and replayed values without starting capture.

Before requesting attachment approval:

1. Inspect processes read-only. Verify that no installed-meter capture, CLI collector, research observer or Frida tool is active. A stale live-status.json is insufficient evidence. Do not stop another session automatically.
2. Confirm the selected game executable, PID, creation time, module path, and disk hashes. Expected hashes remain in runtime-catalog.json. If access is denied, stop and resolve permissions rather than bypassing checks.
3. Choose a fresh UUID/output folder and free viewer port. Show the user the fully resolved command, game PID/build, output paths and 60-second duration. Obtain explicit approval for the new attachment.

After that approval, the equivalent command from the extracted test package is:

```powershell
$package=(Resolve-Path '.').Path
$session=[guid]::NewGuid().ToString()
$env:LOD_CAPTURE_SESSION_ID=$session
$env:LOD_DATA_DIR=Join-Path $package ('Data\approved-'+$session)
$env:LOD_GAME_ROOT='E:\SteamLibrary\steamapps\common\Legend of Defenders'
$env:LOD_VIEWER_PORT='8765' # Must be confirmed free; failure never stops its owner.
$env:LOD_CAPTURE_SECONDS='60'
& (Join-Path $package 'runtime\node.exe') (Join-Path $package 'app\capture.mjs')
```

Resolve the UUID/output/port assignments **before** presenting the actual command for approval; do not silently substitute a different game or output destination afterward. Observation lasts 60 seconds after successful startup, followed by bounded drain/cleanup. Play normally using the existing formation and targeting. No automated currency purchases, equipment changes, failure scenarios or game-file writes are part of this test.

Expected result: exit code 0, status completed, complete true, cleanupConfirmed true, zero undelivered/lost events, matching session identity and captured-event count, and exact accepted totals between raw replay and delivery-journal replay. Confirm that the collector/loopback listeners exited and the game remains responsive. Open the raw recording in the standalone WinForms package. Rewards and Rift Profit must still show Unavailable without verified native coverage.

Failure conditions: an agent/guard/disk error; nonzero exit; incomplete/fatal manifest; mismatched replay totals; missing sequences; backlog/loss; stale owned processes; unknown cleanup; or game instability. Preserve all files and logs, do not start a second observer, and recover only to a new file. Native hook byte restoration/performance and real damage/kill/proc completeness need independently observed local evidence before production approval.

After the baseline succeeds, separately approve ordinary stop, desktop close, game-exit and restart cases. These are distinct attachments. Confirm unique sessions, idempotent cleanup and no cross-session kills/rewards. Rift terminal expense/income/lifecycle validation remains a later, separate task; no 80-Diamond deduction follows from this work.

## Offline validation

Application tests include deterministic fake Frida sessions and injected disk/transport failures; they never evaluate native agent source. Run npm test and npm run test:diagnostics. Additional archived diagnostic suites and the full 2,600,347-event comparison require preserved local inputs; CI uses the committed fixtures. scripts/compare-historical.mjs checks both installed-0.6.1 ingestion and the new file replay path and verifies the two source hashes.

Windows packaging bundles Node, the native binding, all lifecycle/recovery modules and the WinForms executable. Its self-test constructs the native window, replays the preserved combat sample, checks Farming/Rift unavailable states and failure labels, and constructs/cancels an unattached Frida cancellation object. It also launches two synthetic Node children in an isolated temporary directory: the actual desktop StopCapture path must stop/replay only its owned collector while the unrelated fixture process remains alive. Test cleanup then ends the other fixture it launched. Neither child imports Frida or interacts with the game. No system browser or system Node is needed.

Cloud CI cannot establish actual game ABI/hook coverage, attach privilege behavior, native restoration, performance under gameplay, or any real Rift transaction semantics. See validation/phase4 for local results; GitHub Actions supplies the independent application, diagnostic and Windows package checks.
