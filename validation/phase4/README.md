# Phase 4 local validation

Integration baseline: 4212d33fc203a1c8289d73a6eeb8408206e74b95 (PR #8). Native game attachment was not performed. The fixes belong on fix/capture-lifecycle-recovery, targeting feature/rift-mission-profit rather than main.

| Validation | Result | Evidence |
| --- | --- | --- |
| Application, accounting, lifecycle, identity and recovery | 166 passed; 0 failed/skipped | application.tap |
| Configured diagnostics | 31 passed; 0 failed/skipped | diagnostics.tap |
| Additional HR01/HR02 suites | 23 passed; 0 failed/skipped | additional-diagnostics.tap |
| Archive retention | 1 passed; 0 failed/skipped | archive-retention.tap |
| Archived proposal diagnostics | 5 passed; 0 failed/skipped | proposed-diagnostics.tap |
| Total local Node tests | **226 passed** | TAP files above |
| Historical replay against installed 0.6.1 | **2,600,347 events**, both input hashes and 17 combat/report fields match; actual new file replay also matches | historical-replay.json |
| Windows portable application | Native window, preserved DPS sample, Farming/Rift gates, failure labels and actual owned-child stop/replay pass; unrelated fixture survives | windows-package.json |
| Read-only Windows preflight | Process/module identity and research disk hashes pass; no attach | preflight.json |
| Preservation | 671 parent-source hashes and 19 protected source/recording files or prefixes unchanged; native hook/catalog/lockfile Git diff empty | preservation.json |

The application total includes 47 new regression tests, on top of PR #8's 119. Fault tests inject fake sessions, transport failures and disk errors. They do not load native agent source. Existing native-reward fixtures retain accepted totals of Gold 157,283,059,888 / 297,082,199,440, Diamonds 63 / 105 and Castle EXP 28,228,408 / 60,150,012; they still cannot manufacture Rift coverage.

Archive validation retains the 2,145 known legacy diagnostic mismatches and 1,865 unpaired routes; a green retention test does not resolve those mechanics. The Windows process inventory was denied under the restricted sandbox and passed as an authorized read-only user-context check. No hash bypass or attachment was used.

An early Windows compilation found a C# multi-declarator error; it was corrected before the passing package build. Intermediate builds were preserved in separate directories. The delivered test artifact is a new portable package, not an installed update or production release. build-info and the artifact SHA-256 are recorded alongside this report. GitHub PR checks provide independent Node 22/24, diagnostic and Windows build/artifact results for the pushed head.

See [the lifecycle/recovery procedures](../../docs/CAPTURE_LIFECYCLE.md) for exact offline recovery commands, the separately approved bounded capture procedure, failure conditions and remaining native validation gates. File provenance hashes are verified; relocated RAM-image equality, arbitrary third-party injection, real-game hook completeness/performance and native byte restoration remain unproven until approved local testing. Production reward/Rift publishers stay disabled.
