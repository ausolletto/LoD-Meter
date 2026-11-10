# Phase 5 validation

Local Windows x64 / Node v22.21.0: **266 tests passed, 0 failed, 0 skipped**.

| Suite | Passed |
|---|---:|
| Application (including 40 new Phase 5 cases) | 206 |
| Research diagnostics | 31 |
| Additional HR01/HR02 diagnostics | 23 |
| Pinned private archive retention | 1 |
| Archived proposed diagnostics, with private fixture | 5 |

The first archive run lacked a private fixture in the isolated checkout; it failed with ENOENT. The proposal test initially skipped that fixture. Supplying the existing archive through `LOD_HR02_ARCHIVE_ROOT` and a local ignored fixture copy produced the passing results retained here. No fixture or expectation was altered. These private archive cases cannot run on GitHub without the private data; the normal diagnostic CI jobs remain entirely offline.

`historical-replay.json`: **2,600,347 events** across both known SHA-256 recordings match the preserved installed 0.6.1 engine across 17 combat/report fields and current file replay. The first recording was found in the user's preserved `lodmeter v1` directory rather than its previous Desktop path. Neither recording was changed.

`approved-capture-replay.json`: **51,221 events**, session `3c65931a-e07e-4b56-a97c-2b4cb9f4a42d`; raw and journal byte-identical, replay-equivalent and equal to PR #9's combat accounting. Damage **169077013092.80078**, DPS **2753428216.996932**, kills **2203**, zero dropped/undelivered, completed and cleanup confirmed. Crit known hits remain zero (unavailable coverage), Gold complete coverage remains false. The historical manifest lacks a separate delivered-events count; Diagnostics shows that field unavailable rather than inventing it.

`reward-replays.json`: existing approved 60/120-second reward traces pass their retained terminal verifier and the new inert Gold adapter. Exact accepted Gold totals are **157283059888** (55 positive commits) and **297082199440** (258). Serialized replay matches. All sources remain unknown; these traces do not establish complete income, BA/kill ownership or display reconciliation.

`windows-package.json`: bundled Node/Frida loading, native WinForms construction, sample replay, exact Gold display, crit table, unavailable states, raw diagnostics, existing Rift/Farming reports and owned-process cleanup passed. Unrelated synthetic process remained alive. No game attachment or browser was used. `diagnostics-preview.png` was visually inspected. The ZIP is an unreleased test artifact; its hash and size are in `artifact.json`.

`preservation.json`: original PR #9 checkout remains clean. Production native scripts, runtime catalog, capture lifecycle/module safeguards, journal recovery, Rift accounting and dependency lockfile are byte-identical to PR #9. Private recordings are excluded from the commit.

GitHub's PR checks separately exercise Node 22 and 24, diagnostics and Windows packaging. Consult the stacked PR for final run links and the downloadable CI artifact. Cloud tests cannot validate actual native crit/source/owner coverage, Frida callback ordering/performance, status durations or game behavior. Those require the separately approved procedure in `docs/PHASE5_TELEMETRY.md`.
