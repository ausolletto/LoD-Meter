# Phase 5.1 storage restart — prepared, not attached

## Previous interruption: evidence and causes

Session `6f2b91a8-d356-4db0-8d94-2ab4939d0d51` remains **fatal/incomplete**. The capture manifest records the first stop at **19:26:01.930 CET on 10 November 2026**: the viewer journal's synchronous write failed with `ENOSPC`. C: was independently observed with zero available bytes. Agent stop, unload, detachment and restoration checks completed; cleanup was confirmed. Finalization was at 19:26:11.971 CET, after the old ten-second delivery drain tried a permanently failed journal. The event span is 16.953 seconds, not a completed minute.

The three streams shared the full C: volume. Native messages and the raw journal were durable before viewer delivery. Consequently, all **21,588 raw records** reconstruct exactly from native wire, while the viewer contains an exact **21,313-record prefix**. The remaining **275 records** are preserved raw, not silently lost. Raw/viewer full replay is unequal; recovered raw accounting is equal and remains incomplete. Raw SHA-256: `c78a4cae757c0b187f4ece2b0078da13d139ad7420538c8c5d2b1eb589a67cf4`.

Contributing design gaps were: no free-space preflight, no low-water monitor, no raw/viewer byte budget, no cleanup reserve, and inherited C: temporary paths. Native wire already had a 128 MiB cap; it did not cause this failure. Neither the event nor evidence cap was reached. We cannot attribute every byte that filled C: to the meter or exclude concurrent applications.

Two additional issues were found independently of ENOSPC:

- A lost HTTP acknowledgement could append duplicate delivery bytes, although accounting deduplicated them. Stable delivery IDs now make retries idempotent; actual repeated agent events remain in both journals.
- The prior **4,409 native evidence callbacks / 16.953 seconds** imply roughly 15,604 callbacks over a minute if activity stays similar. The old 10,000 cap would then stop around 38.45 seconds. The reviewed new cap is **25,000**. This is an extrapolation, not another observed failure.

`MonoDataCollector64.dll` was already loaded before the previous attachment. There is no evidence that it caused the disk failure, but the process was not pristine. The strengthened conflict check refuses that module. At initial restart preflight, PID 19872 still had it loaded. **Manually restart the game without external instrumentation before approving observation.** This preparation neither restarts nor attaches to the game.

## Storage and environment

All project writes use G:. No machine-wide or user-wide TEMP/TMP setting is changed. Existing manifests retain their original absolute paths as provenance; recordings themselves are accessed at their verified relocated G: paths.

| Purpose | Location / policy |
|---|---|
| Source and dependencies | `G:\LoD-Meter\Workspace\phase51-research-20261110`; existing Git branch/dependency tree preserved |
| New capture | `G:\LoD-Meter\Recordings\Current\phase51-b388ce86-fb69-4c59-b485-7f046f7ecbc3` — must not exist before attachment |
| New native/Node temp | `G:\LoD-Meter\Temp\phase51-b388ce86-fb69-4c59-b485-7f046f7ecbc3` — fresh, session-private |
| Data files | raw, viewer journal, native wire, manifests, integrity/status/configuration and atomic manifest `.tmp` files stay in that capture folder |
| Cleanup reserve | 16 MiB physically written and fsynced before native initialization; only this disposable file is released before final manifests |
| Desktop data | `G:\LoD-Meter\Recordings\Current`; session console logs capped at 4 MiB, explicit warning on omission; diagnostic export defaults here |
| Desktop Node children | `runtime-temp` under desktop data; collector switches to fresh session temp before loading Frida |
| Tests | `G:\LoD-Meter\Temp\offline-storage-tests`; only synthetic fixture cleanup is permitted |
| Build intermediates | repository `.build-cache\temp-<UUID>`; build script scopes TEMP/TMP/TMPDIR and restores them afterward |
| Build output | repository `dist\LoD-Meter-phase51-storage-win-x64-20261110-v3`; original packages are preserved |
| npm cache for local work | `G:\LoD-Meter\Cache\npm`, process-only `npm_config_cache`; capture never invokes npm |
| Reports | repository `.transport` / `validation\phase51-storage`; private recordings are not committed |
| Legacy incomplete report/recovery | `G:\LoD-Meter\Recordings\phase51-6f2b91a8-d356-4db0-8d94-2ab4939d0d51` |

The packaged launcher sets TEMP/TMP/TMPDIR before Node starts, disables Node compile caching, clears inherited V8 coverage output for that child, and rejects unreviewed `NODE_OPTIONS`. It restores its own environment afterward. Native initialization occurs only after storage setup. Frida's installed binding references `GetTempPathW`; the child environment directs supported helper temp operations to G:. Helper writes are monitored, not an OS-enforced quota. Actual future helper behavior still needs approved live validation.

Windows user TEMP/TMP remain `C:\Users\theod\AppData\Local\Temp`; machine TEMP/TMP remain `C:\Windows\TEMP`. The application does not use these for planned capture/test/build writes. Windows-managed event logs, crash handling, paging and unrelated programs are outside this per-process storage policy; no claim is made that Windows itself never writes C:.

Initial read-only available-byte check: **G: 254,808,616,960**, **C: 28,502,339,584**. E: (game/read-only) had **154,516,090,880** bytes free. F: is unused. Exact refreshed values and timestamp are in the prepared-plan report. Node is bundled on G: for the final command; the system Node on C: is not required.

## Limits, lifecycle and failure conditions

- Preflight requires **2,048 MiB free plus the 512 MiB session budget** on every writable volume and the Windows system volume. CLI flags `--min-free-mib`, `--max-session-mib`, `--max-temp-mib` configure reviewed bounded ranges; the desktop collector also accepts `LOD_MIN_FREE_MIB`, `LOD_MAX_SESSION_MIB`, `LOD_MAX_TEMP_MIB`.
- Each managed journal/wire write checks space and the shared session budget. A one-second monitor checks native temp growth, actual session files and space. Startup checkpoints do the same before observation can start. Historical recordings are excluded from this session's budget.
- Runtime low-water threshold: 2,048 MiB. Session budget: 512 MiB including the 16 MiB reserve and sampled temp. Native temp cap: 128 MiB. The application-owned stream writes cannot exceed their remaining budget; native helper bursts/external programs are not hard-quota controlled. No recording is deleted to free space.
- 60 seconds; 150,000 transformed event deliveries; 25,000 native evidence occurrences; 10,000 pending events; source batch maximum 2,000; viewer batches maximum 500; native nesting/buffer depth 64; wire message maximum 4 MiB; wire stream maximum 128 MiB.
- Startup deadline 15 seconds, cleanup operation timeout 5 seconds, transient-delivery drain 10 seconds. Permanently poisoned journals are no longer retried during drain. Stop/unload/detach still run; incomplete cleanup retains the observer lease until the owning process exits.
- A failed native-wire write seals the stream against further appends. Partial records remain original evidence. Recover only validated complete records to a fresh file. Recovery never establishes original completeness or invents missing events.
- Missing space/identity/hash evidence, foreign instrumentation, occupied observer port, startup failure, event/budget overflow, conflicting evidence, journal/wire failure, process restart or uncertain cleanup prevents a successful status. Startup failure may leave only an incomplete manifest/wire prefix. No automatic attachment retry occurs.

The ten additional native hooks, exact signatures, RVAs, PreparedHit fields and **1,497 pinned native byte ranges** are unchanged; see [the native contract table](PHASE51_RESEARCH_TEST.md#exact-additional-hooks). Only the reviewed evidence-count cap changes. Production reward/crit hooks remain disabled. No game argument, return value, save, currency, targeting or equipment modification is introduced. File hashes are checked from the actual process/module paths; live signatures/bytes are checked after a separately approved attachment and before any listener is enabled. Read-only preflight cannot prove RAM bytes.

## Exact fresh command — STOP before attachment

The output and temp folders must remain absent. This command is proposed, **not executed**:

```powershell
& 'G:\LoD-Meter\Workspace\phase51-research-20261110\dist\LoD-Meter-phase51-storage-win-x64-20261110-v3\Run-Phase51.ps1' `
  -Mode Attach `
  -GameRoot 'E:\SteamLibrary\steamapps\common\Legend of Defenders' `
  -OutputDirectory 'G:\LoD-Meter\Recordings\Current\phase51-b388ce86-fb69-4c59-b485-7f046f7ecbc3' `
  -TempDirectory 'G:\LoD-Meter\Temp\phase51-b388ce86-fb69-4c59-b485-7f046f7ecbc3' `
  -Session 'b388ce86-fb69-4c59-b485-7f046f7ecbc3' `
  -MinFreeMiB 2048 -MaxSessionMiB 512 -MaxTempMiB 128
```

Use `-Mode Prepare` for the same read-only process/build/space/port preflight. It leaves the proposed capture and session-temp folders absent and never imports or attaches Frida. The Windows process inspector uses separate `G:\LoD-Meter\Temp\preflight-<UUID>` scratch space, because that subprocess can create its environment temp directory. The earlier unused preparation temp folder is preserved; it contains no game capture. Keep the launching shell alive during an approved capture. Ctrl+C or the session-specific stop-request file requests safe stop; do not kill unrelated processes.

Technical success requires complete status, confirmed cleanup, zero dropped/undelivered events, raw/viewer byte equality, independent native-wire reconstruction and replay-equivalent accounting. Supported crits and accepted Gold remain observed partial-coverage metrics; complete Gold rates, hero recipients, Cow settlement joins and other crit routes are not inferred. The preserved incomplete recording is a regression reference, not a completed gameplay validation.

**Explicit approval is required before running Attach, and the current external-instrumentation blocker must first clear.** No attachment, merge or production release is part of this preparation.
