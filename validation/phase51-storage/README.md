# Phase 5.1 storage restart validation

Prepared 10 November 2026. **No attachment occurred.** Proposed session: `b388ce86-fb69-4c59-b485-7f046f7ecbc3`; neither its capture folder nor session-temp folder exists. Read-only preflight is **blocked** by pre-existing `MonoDataCollector64.dll` in game PID 19872. Game hashes and observer/viewer port checks pass. `prepared-plan.json` and `paths-and-package.json` contain timestamped storage evidence.

| Local Windows Node 22.21.0 suite | Passed | Failed / skipped |
|---|---:|---:|
| Application (17 new storage/restart tests) | 252 | 0 / 0 |
| Standard diagnostics | 31 | 0 / 0 |
| Additional diagnostics | 23 | 0 / 0 |
| Archive retention and proposed telemetry | 6 | 0 / 0 |
| Total | **312** | **0 / 0** |

Windows packaging passes native WinForms construction, bundled Node/Frida loading without attachment, real-excerpt replay, Farming/Rift/Diagnostics gates, exact Gold display, owned-process cleanup and research bundle compilation. The ZIP is a test build, not a release. The desktop shortcut was backed up on G: and updated to this package with `--data-dir G:\LoD-Meter\Recordings\Current`.

The packaged Prepare launcher was tested against the real process without attachment. It uses separate G: preflight scratch, leaves proposed session paths absent, restores its process environment, and returns failure on external instrumentation. User/machine TEMP/TMP were not changed. Git `fsck --full` and dependency verification exit 0; existing dangling objects are preserved.

`recording-regressions.json` verifies **2,600,347 historical events** against the original 0.6.1 baseline across 17 fields, the successful **51,221-event** capture, and the incomplete **21,588-event** capture. The latter retains exact Gold `142096013600`, 2,156 critical hits among 2,158 supported flags, native-wire/raw equality and its incomplete status. Its raw/viewer mismatch is preserved, not promoted to success.

Fault tests cover low space, ENOSPC and interrupted raw/viewer/wire writes; managed-byte limits; native-temp growth; lost/delayed acknowledgements; conflicting/foreign delivery identity; fresh-session restart; and validated-prefix recovery. Reserves release for metadata, cleanup is verified and original evidence is never repaired in place. Native helper temp limits are monitored, not OS quotas.

Native observational code, accounting reducers and dependencies are byte-preserved (`preservation.json`). The only native contract change is the evidence ceiling, 10,000 to 25,000, based on the prior trace rate. Ten methods, signatures, fields and 1,497 byte guards are unchanged.

Root cause, writable paths, exact command and approval requirement: [PHASE51_STORAGE_RESTART.md](../../docs/PHASE51_STORAGE_RESTART.md). Cloud test results are linked in the stacked PR when available; cloud CI cannot verify the local game or private recordings.
