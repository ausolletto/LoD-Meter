# Phase 5.1 failed capture investigation

Session: `022b99eb-e670-4956-ad89-0610436c12f7`. All investigation work is offline or OS/file inventory only. No new attachment, automatic retry, production activation, game-file edit or evidence replacement.

## Confirmed failure sequence

1. Startup passed all research ABI/layout and 1507 byte-range checks before any research listener installation. The saved hook summary records 45 installed listeners. Preserved agent hashes match the package used.
2. After 31.578 seconds of event time, one recorded Commit frame (`native:25109`) accumulated 85 HP entries. Only 64 damage records survived for that frame; 21 subsequent calls threw `Buffered HP evidence limit`. Those 21 loss records triggered the host stop at 2026-11-10T20:11:21.998Z. The retained frame spans normal/summon sources, two owner IDs and 21 enemy lifetimes; this is not proof of 85 independent critical hits or a single gameplay attack. Its crit coverage is unsupported.
3. During stop, the research RPC called listener detach, `Interceptor.flush()`, then immediately checked original bytes in the same observation script. That restoration check threw `Native byte mismatch at 0xcd60c0`. This was a **shutdown check**, not the startup guard.
4. The host records `Agent stop: Native byte mismatch at 0xcd60c0`, sets cleanup unconfirmed, and continues unload/detach attempts. No unload/detach error is recorded, but the old host did not record per-stage success or verify bytes after unload. It correctly cannot claim proven cleanup. The final manifest is incomplete, with 45431 events and zero undelivered events. The reported collector exit code 1 is consistent with this path; a separate exit-code log was not preserved in the session directory.

## Native bytes and installation order

Expected first 16 bytes at GameAssembly RVA `0xcd60c0` (`CombatDamagePipeline.Commit`):

```text
48 8b c4 53 56 57 41 54 41 55 41 56 41 57 48 81
```

Read-only PE mapping found these exact bytes in the installed DLL at file offset 13454016. GameAssembly SHA-256 is `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`; metadata SHA-256 is `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`. Both match the research catalog and preserved verification.

**The observed live bytes at the failed shutdown check are unavailable.** The old exception saved only the RVA; neither wire nor manifests contain a memory dump. Disk bytes cannot substitute for those missing live bytes. No current memory read or attachment was attempted to reconstruct them.

The research guard runs before the first Interceptor attachment. Commit is the first research hook and is installed once; the inspected production helper code does not install another Commit hook. Afterwards the remaining research hooks and existing DPS/attribution/recovery listeners install. Frida interception itself can patch native entrypoints even though callbacks only observe game behavior. A same-script shutdown check therefore occurs after our own instrumentation has modified that address. [Frida documents interceptor flushing](https://frida.re/docs/javascript-api/#interceptor); its [17.26.2 implementation](https://github.com/frida/frida-gum/blob/17.26.2/bindings/gumjs/gumquickinterceptor.c) is the relevant dependency source.

The preserved preflight module inventory contains no known Frida/MonoDataCollector module. That is not proof that no external instrumentation existed later. Transient own-hook restoration, foreign instrumentation or another in-memory change remain possible explanations for the shutdown mismatch. Its precise cause is **not established** without the missing observed bytes. No signature is relaxed and no bytes are manually restored.

## Evidence validation

- Raw and viewer journals: 45431 records, 28244565 bytes each, byte-identical.
- SHA-256 of both: `1772a1e1fb917ca11978f0d5a84fcda241d1962f57e99b577e9df9f3925bf24e`.
- Native wire: independently reconstructs every normalized raw event; SHA-256 `e936d2c0f3e3f9b4fc7d7b2b6682bc69191a0840c168b0dd64a937aafd8a2351`.
- Full numerical replay snapshots agree; original manifests and all files are preserved with separate hashes.
- Recorded damage: 61528465015.6875; recorded kills: 741. These are incomplete-run observations, not complete gameplay totals. The missing 21 HP amounts cannot be recovered or invented from the retained loss records.
- Observed crit flags: 4312 critical / 4658 known hits; unsupported routes stay unknown.
- Accepted Gold: Kill 175897928184; Basic Attack 112265676; deferred source-unknown 133674081236; total observed 309684275096. Exact Int64 accounting and partial coverage gates are retained. No complete Gold rate or per-hero reward ownership is claimed.

## Fixes and their limits

- Keep the 64-entry bound. On overflow, preserve buffered/current HP as crit-unknown, emit one explicit loss and require stop; subsequent HP within that invalid frame is streamed without buffer growth. Do not infer critical flags or continue a successful session.
- Split research preparation from installation so the stoppable object exists even if installation partially fails. Reject duplicate owned interceptor addresses. Stop attempts every owned listener cleanup even after another step fails and remains idempotent.
- Check all 1507 original byte ranges from the already-attached identity probe **after observation-script unload**, before probe unload/session detach. Record exact expected/observed mismatches, method bytes and cleanup stages. A failed unload or unreadable/mismatching range keeps cleanup unconfirmed. Startup checks remain unchanged in strength.
- Persist `cleanupConfirmed:false` before attachment. Both updated collectors check prior manifests in the shared capture-history root before attaching. An unconfirmed session for the same process start blocks reuse even after the TCP lease disappears with collector exit. A verified new game process start is required. Invalid manifests fail closed.
- This cooperative protection covers the configured history root and updated packages. It cannot stop an old executable, a foreign observer or a deliberately different unshared history root. Use `LOD_CAPTURE_HISTORY_ROOT=G:\LoD-Meter\Recordings` consistently; originals must remain present.

`cleanupConfirmed:false` means safe restoration was not demonstrated. It does not prove the game is still hooked, nor does a collector exit/free port prove restoration. Do not reattach to that process or clear/delete the manifest to bypass the block. A read-only inventory during this investigation found the user had already restarted the game: old PID 26692/start 20:05:31Z; current PID 20316/start 20:12:37Z. No known instrumentation or observer conflicts were found; lease port 39617 and an ephemeral viewer port were available. This snapshot does not authorize attachment or guarantee future state.

## Read-only preflight for the new package

The command below only prepares a plan and checks OS inventory/files/history/ports/storage; it never imports Frida or installs native hooks. Use a new shell or set execution policy only for that shell if required. Project paths, temporary data and reports stay on G:. Do not change machine-wide TEMP/TMP.

```powershell
$env:LOD_CAPTURE_HISTORY_ROOT = 'G:\LoD-Meter\Recordings'
$session = [guid]::NewGuid().ToString()
& 'G:\LoD-Meter\Workspace\phase51-research-20261110\dist\LoD-Meter-phase51-restoration-win-x64-20261110\Run-Phase51.ps1' `
  -Mode Prepare `
  -GameRoot 'E:\SteamLibrary\steamapps\common\Legend of Defenders' `
  -OutputDirectory "G:\LoD-Meter\Recordings\Current\phase51-$session" `
  -TempDirectory "G:\LoD-Meter\Temp\phase51-$session" `
  -Session $session -MinFreeMiB 2048 -MaxSessionMiB 512 -MaxTempMiB 128
```

For another separately approved live test: verify the current process is different from the failed session, capture is stopped, all module/file hashes and instrumentation checks pass, history root is shared, output/temp are fresh, and storage meets policy. Retain 60 seconds, 150000 event maximum, 25000 evidence limit, 10000 pending events, 2000 source-batch maximum, 500 HTTP batch size and 64 scope/buffer limits. No automatic retry. Approval must name the new package/session; this preflight is not approval.

Success requires zero loss/undelivered events, exact raw/journal/wire replay, all cleanup stages successful and a post-unload restoration result with all 1507 ranges matching. Any overflow, native mismatch, failed cleanup, changed process/build or missing evidence requires incomplete/fatal status and evidence retention. Windows/game-specific timing and the new post-unload probe still require that separately approved bounded test. Production reward/expense hooks remain disabled.
