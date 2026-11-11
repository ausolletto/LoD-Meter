# First official Windows Beta: integration readiness

Candidate: **0.7.0-beta.1**. Status: **integration review candidate; not release
approved**. This work does not merge main, publish/tag a release, create a real
publisher key, change installed files, read/change an active game save, attach to
the game or enable research hooks.

## Included ancestry and application behavior

The new branch starts at current main `a1cd55c69ee198a49caf2646bf928eac2bc22fed`
and integrates #19 (`f700ccea02099dfea801423acbe2c52475b68be4`), which retains the
complete compatible #8–#17 chain. No old PR or branch is overwritten. The single
integration PR targets main. The `releases/baseline.json` gate now pins #19 as the
required reviewed ancestor, so a release cannot accidentally omit the updater.

Included: the WinForms desktop and bundled Node/Frida runtime; actual HP-loss
capture and attribution/reconciliation reports; native build/PID/module/observer
and cleanup/lifecycle guards; transactional journals and UTF-8 handling; recording,
replay, recovery and offline read-only save/preset import; Gold/Diamond/EXP accounting
and Rift profit models; Combat Analysis/coverage/kill provenance UI; signed private
Stable/Beta update discovery, user approvals, an independent helper, immutable
versions, atomic pointer activation, backup, rollback and recovery.

**Not included/enabled:** #18 terminal research agents or contracts; production
native reward/crit research instrumentation; unverified ownership or reward values.
The economic/critical dashboards use accepted existing events and recorded evidence;
unsupported live fields remain unavailable. Complete live Gold/Rift economics,
remaining crit routes and kill ownership are not promised by this first Beta.

## PR #5 reconciliation by behavior

PR #5 diverges 7 commits ahead / 14 behind the old main comparison. Its whole
engines, shared-listener connect path and competing packager are not merged.

| Behavior | Integration decision and evidence |
| --- | --- |
| Transactional batch validation/journal rollback, fsync/tail failure and concurrency | Retain newer `journal.mjs`, identity/delivery acknowledgements and fail-incomplete lifecycle tests from #9–#14. No older server replacement. |
| Dynamic labels such as `__proto__` / `constructor` | Compatible defect fixed in `engine-base.mjs` using own data properties; aggregation/JSON/replay regression added. No global prototype mutation. |
| Strict fields and malformed retries before dedup | New `incoming-contract.mjs` checks fresh HTTP deliveries before journal/delivery dedup. Legacy replay keeps missing IDs and older unknown-crit semantics; managed session identities remain enforced. |
| Explicit data directory and persistent user history | Managed launcher/Node children retain external data routing. Desktop/server now prefer external `saved-history.json`; malformed input is not overwritten or silently replaced. Windows binding and HTTP tests cover this. |
| Authentication/no takeover | Retain token-gated loopback writes and owned isolated server. Bind failure never replaces another listener. Shared-service reuse and its handshake are deliberately unsupported, not silently half-ported. Updater credentials are separate. |
| Replay aliases, ordering, death/proc/recovery accounting | Current engine aliases and journal identity/replay tests retained; pinned native reward and historical recordings are compared without rewriting their bytes. |
| Legacy environment/shared-service token override and strict global timestamp rejection | Not retained as a live Windows contract. The owner-created isolated server uses an ephemeral token and sequence/session identity; legacy/deferred event timestamps keep replay semantics. No shared listener is reused or replaced. |
| Automatic Steam-library discovery | Not retained. First Beta supports the existing explicit Game folder picker / `LOD_GAME_ROOT` and fails native preflight on mismatch. Automatic library scanning is optional future work, not a required path for this Beta. |
| User-overridable runtime catalog | Deliberately excluded: would weaken shipped build/native binding trust. Keep signature/hash-gated immutable catalog assets. |
| General-purpose legacy copy/migration CLI | Not retained. Existing G: data routing and owner-run copy/backup procedure are supported; no implicit migration or overwrite of saves/captures occurs. |
| Alternative `packaging/*`, old WinForms stub and standalone auth tests | Excluded as architecture-specific/obsolete. The real existing desktop build/self-test and updater integration suites are the release path. |

No known **required** Beta behavior is intentionally left behind in PR #5. The
explicit unretained proposals above are unsupported/optional or conflict with
historical replay/native trust. This is not a claim that PR #5 was merged or every
old test ran unchanged. Any future shared-listener or automatic-discovery support
requires its own reviewed contract/tests.

## Diff/privacy/native review

`scripts/audit-beta-release.mjs` inventories the complete diff against the pinned
main, checks required ancestry, rejects #18-only files, secrets/private-key/save/
binary additions and unexpected captures, and verifies the four native collector
agent sources remain byte-identical to main. Additional integration changes are
limited to the compatible fixes above, release policy/CI, documentation and
sanitized validation provenance.

Unnecessary machine/session validation report copies are removed from the integration tip, and three historical guides now contain runtime-neutral engineering guidance. The minimization manifest lists paths only; it does not repeat session IDs, private capture digests, disk observations or user-profile prefixes. Original evidence remains in #19’s development history. Native contracts, RVAs, game IDs, tests and original installed/recorded files are unchanged.

The two pinned accepted-reward NDJSON fixtures (1,555 / 3,382 lines) remain only as
private-repository replay evidence; they contain game awards/session identities,
not credentials or balances. They and research/validation archives are **not shipped**
in production. The production artifact audit rejects research hosts, user-data
directories, saves, private-key material, profile paths and non-approved telemetry
fixtures. Production self-test reports omit the build-machine path. No new real
capture, game binary, account database or credential is committed by this work.

## Data/configuration boundary on G:

| Data | Supported location/policy |
| --- | --- |
| Application, Node/Frida and immutable reference/catalog assets | `G:\LoD-Meter\Managed\versions\<version>`; replaceable version only |
| Recordings, journals, user history, desktop settings and imported snapshot files | `G:\LoD-Meter\Recordings\Current` or explicitly selected external data path; managed state rejects a data directory inside Managed |
| Account/game save | Original game-managed location; imports are read-only. Never relocated or packaged by the updater. Any copies on G: belong outside Managed. |
| Presets/reference files | External data/reference paths; no migration rewrites or inferred values |
| GitHub release credential | Per-user Windows Credential Manager; no token file in versions |
| Update state/channel/cache | Managed root, separate from version contents; signed package may not write user-data directories |
| Legacy applications/research/checkpoints | Existing `Applications` / `Workspace` preserved; no shortcut or installation was changed |

This confirms the configured/code-enforced boundary and synthetic preservation
tests, not an intrusive inventory of the user's private account/save contents.

## Validation and remaining owner gates

Current execution results are in `validation/beta-integration/results.json` and the
integration CI. Node 22/24 run the complete application suite, diagnostics and
additional inert diagnostics. Windows compiles/self-tests the real standalone
production layout, exercises updater/rollback/corruption/interruption tests and
runs the production signing script with an ephemeral **test** key. Production
audit verifies research hosts are absent; original closed historical recordings
are read-only replay regression inputs, not published artifacts.

Remaining release blockers are explicit:

1. Owner review/approval and merge of this single integration PR into main, keeping
   the reviewed ancestry (or an explicitly reviewed equivalent baseline policy).
2. Real publisher-key commissioning, reviewed public trust and protected signing
   environment verification. No real private key was generated or exposed here.
3. Separate reviewed exact version/channel/source approval in `releases/approved.json`
   (still empty), followed by an owner-dispatched build and separately approved
   publication. No dispatch or release publication is performed here.
4. Owner-run first G: bootstrap/ACL/credential acceptance and subsequent real private
   release update after an approved release exists. Test signatures and mocked
   HTTP transport do not prove a live publisher installation.
5. Owner acceptance of the declared live-economic/crit coverage limits above. If
   complete live reward telemetry is a first-Beta requirement, it remains blocked
   on independently reviewed native evidence; #18 is not a shortcut to approval.

Use the **separate** `FIRST_BETA_OWNER_RUNBOOK.md` for commissioning and installation.
The existing `UPDATER.md` remains the protocol/rollback reference. Stop at review;
no automatic merge, real signing setup, release or installed migration is authorized.
