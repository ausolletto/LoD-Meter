> Release-integration follow-up: see BETA_RELEASE_READINESS.md and FIRST_BETA_OWNER_RUNBOOK.md. The new integration PR targets main, retains the complete #8–#17/#19 ancestry, and implements compatible PR #5 boundary/history fixes. The release policy now pins #19; the text below preserves PR #19’s original reconciliation context.

# Updater release-baseline reconciliation — 2026-11-11

No PR was merged, retargeted or closed by this work. No release was published.
The implementation branch starts at **#17**, commit
`419b27619b1a584ff9ce0e091b0a245efde78437`. It preserves the current Combat
Analysis/coverage UI and the bundled Windows/Node/Frida application. The updater
PR targets that branch so reviewers see only updater changes.

The **official publication baseline is reviewed `main`**, not an open PR head.
Current merged main was `a1cd55c69ee198a49caf2646bf928eac2bc22fed`. The release
pipeline refuses any source commit outside main ancestry and requires a separate,
reviewed exact version/channel/commit entry in `releases/approved.json`. That list
is intentionally empty. The #17 candidate is not represented as approved.
`releases/baseline.json` additionally requires the release source to retain #17
as an ancestor. If the owner chooses a reviewed squash integration instead, the
equivalent baseline identity must be updated in a separate reviewed policy change.

| PR | Reconciliation disposition |
| --- | --- |
| #1, #4, #7 | Already merged: initial work, consolidated 0.6.1/research, Farming Tracker. Preserve history. |
| #2, #3, #6 | Older desktop/report/farming branches incorporated through #4/#7; do not merge their old heads over the integrated implementation. Closing as superseded is an owner decision. |
| #8 → #9 → #10 → #11 → #12 → #13 → #14 → #15 → #16 → #17 | Linear descendants of main: Rift accounting, lifecycle, diagnostics, isolated research tooling, storage, UTF-8, restoration guards, Gold research accounting, Combat Analysis, coverage. Retained in candidate in that order. Owner should review/merge in dependency order, or review one consolidated integration PR. |
| #18 | Research-only terminal provenance, not a production UI dependency. Excluded from candidate. No production research hook activation. |
| #5 | Diverged: 7 commits ahead / 14 behind main at inspection. Reconcile by intent below; merging its older complete files would regress integrated functionality. |

## PR #5 file/intent reconciliation

- `engine.mjs`, `engine-live.mjs`, `engine-v02.mjs`, `event-contract.mjs`:
  retain current Meter exports, event identities, reward evidence and ordering
  semantics. The older mandatory-ID contract and cloned engine are not compatible
  replacements for the integrated accounting. Additional strict field validation
  can be proposed independently; it is not silently transplanted into historical
  replay by this updater PR.
- `server.mjs`: retain the newer transactional journal, sequence acknowledgements,
  delivery identities, UTF-8 handling and explicit incomplete state from #9–#14.
  The older journal implementation is superseded. Existing authenticated POST
  capture remains unchanged.
- `capture-connection.mjs`, `capture.mjs`, `server-live.mjs`, `viewer-server.mjs`:
  retain the isolated, owned `CaptureLifecycle` server and its token; do not add
  the older shared-listener connect/reuse path. Current desktop explicitly avoids
  starting a second server with a different token. Updater authentication is a
  separate Credential Manager credential and is never passed to capture.
- `Desktop/LoDMeter.cs`, `app-paths.mjs`, `game-path.mjs`, `migrate-data.mjs`,
  `discover.mjs`, `replay.mjs`: keep current portable controls, explicit data/game
  directory options and read-only replay/save imports. Migration here leaves old
  installations intact and reuses the existing G: recording directory, rather
  than applying an older implicit data migration to user files.
- `packaging/*`, `.github/workflows/windows.yml`, `windows-package.yml`:
  keep the integrated `Desktop/build-desktop.ps1` and its existing native-window,
  runtime/replay and lifecycle self-tests. Add updater and approval workflows to
  that path; do not introduce a competing packager or older standalone UI stub.
- `test/DesktopAuthentication.cs`, `test/reliability.test.mjs`, README changes:
  these describe the divergent shared-listener/legacy-engine design. They are
  not claimed as passing against an incompatible architecture. Current baseline
  tests passed 321/321 before editing. New updater tests exercise its separate
  authentication, signature, failure and preservation boundaries. A future PR
  may port any additional compatible cases rather than merging old fixtures.

This is an explicit exclusion/supersession reconciliation, not a claim that all
PR #5 behavioral changes were merged or tested. Its remaining independent
validation proposals must be reviewed as such. Publication is blocked until the
owner approves the candidate stack, updater implementation, trust key and exact
release source identity. This avoids choosing an old branch as a release baseline
or silently shipping unreviewed research code.
