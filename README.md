# Legend of Defenders Combat Meter v0.1

Local companion prototype. It does not edit saves, gear, targeting or game files.

## What is implemented
- Combat-event accounting: actual HP-loss damage, element/source categories, separate status attribution, hit/crit counts, confirmed kill ownership, proc attempts versus verified activations, actual Castle recovery and reward rates.
- Event IDs and enemy lifetime IDs prevent duplicate counts. Status-attributed damage is never added again to total damage. Unknown kill credit is retained, not guessed from DPS.
- Local interface at http://127.0.0.1:8765 with the five battle reports imported from the local save. These are snapshots, not live data.
- Authenticated localhost event ingestion and an append-only NDJSON journal; replay.mjs recalculates a captured session.
- Discovery-only Frida agent that reads runtime class/method signatures and fields for candidate callbacks. It enables no combat hooks.

## What is NOT working yet
Live game events are not connected. Proc totals and kill ownership remain unknown until runtime method semantics, enemy lifetime identifiers and reward-source attribution are verified. The capture agent is discovery-only; this is not a finished live DPS meter.

## Start the viewer
Use the existing Node installation: node server.mjs from this folder. Open http://127.0.0.1:8765. The interface initially says live capture disconnected. No sample events are auto-loaded.

## Next gated step
With approval, install official Frida Node bindings with npm install frida, then run node discover.mjs --discover while the game is running. This attaches a discovery script to the game process, records runtime-catalog.json and detaches. No combat hooks or save edits are made. Verify signatures and ownership fields, then implement build-hash-guarded bindings and validate them in a controlled battle before enabling the live collector. Discovery and the Frida dependency have not been run/installed in this version.

## Event contract
Every event has kind, id (unique), and t (monotonic seconds within one session). damage additionally requires actual:true and amount equal to actual HP removed, not requested damage. Do not emit both outer and nested damage paths for the same hit. ownerId is the validated root hero ID; keep it absent if unknown.
- damage: amount, ownerId?, source?, element?, crit?, overkill?
- buff_attribution: amount, ownerId?, buff. Attribution only; does not increase total damage.
- death: enemyLifeId, ownerId?, creditConfirmed. Use a new lifetime ID for pooled enemy reuse.
- proc: ownerId?, proc, stage (attempt or activation), activationConfirmed. Attempts do not imply activations.
- recovery: resource (hp/mp), amount (actual restored), ownerId?. Do not include overheal as actual restoration.
- reward: resource (gold/diamonds/exp), amount. Emit actual awarded amounts, not inventory deltas mixed with spending.
- capability: metric, available. kill_credit is enabled only after native ownership validation.
- loss: count. Count dropped capture events and qualify rates as incomplete.

## Sources and limitations
Current game's metadata contains DPSManager.RegisterHeroDamageBreakdown, RegisterBuffDamageToHero, RegisterHpRestore, RegisterMpRestore, SimpleEnemy.Die, CombatSkillDamageDebug.get_CurrentAttacker, and named proc methods. String presence establishes candidate names only. Old research offsets are not reused. Damage-report ownership does not establish Kill Gold ownership, especially for DoTs and summons. Frida API: https://frida.re/docs/javascript-api/ ; Node binding: https://github.com/frida/frida-node

## Validation completed
Accounting tests: duplicate damage/deaths, DoT attribution overlap, unknown ownership, attempt/activation separation, recovery, DPS/rate denominators and rejected requested-damage events. Runtime hooks and game capture are untested.

## v0.2 screenshot reference
The user supplied a LoD Stats screenshot showing final-hit kills, session share, last-15-minute share, total kills/minute and an uncredited row. Exact public source/download was not located in searches for LoD Stats, LoDStats, BackQuote, Legend of Defenders stats overlay, BepInEx and MelonLoader. Absence from search is not proof that no public release exists. These displayed metrics were added independently to this prototype; no original source code was available or reused. Session and rolling shares include unattributed kills in their denominators. The last-15-minute window is based on event time, not number of battles. Live capture remains disconnected.

## First live bridge (runtime verification pending)
Discovery completed on the local installed Frida version 17.26.2. Start with node capture.mjs while the game runs. The host verifies both GameAssembly and metadata hashes against runtime-catalog.json, attaches the observational live-agent.js, journals events and feeds the viewer. Ctrl+C detaches. No save or targeting edits. Damage is observed positive HP loss in ProcessIncomingDamageHit, excluding nested same-target losses; death credit uses _lethalDamageAttacker mapped through StatOwnerHeroId. Enemy pointer, spawn serial and observed OnEnable generation form lifetime IDs. These measurements need a live comparison against the game report. Kill Gold reward ownership is not proved by lethal-attacker credit. Proc checks and synchronous damage-producing calls are separate; delayed proc effects, summon ownership edge cases and recovery are not fully covered. No old absolute function offsets are used.

## Phase 2 reliability

Run `npm test` (Node >=22). Tests use Node's built-in runner and temporary
journals; they do not attach Frida or write game files. The historical validation
JSON files remain unchanged and are not executable tests.

### Ingestion and recovery

`server.mjs` and the `server-live.mjs` alias validate each complete batch on an
isolated copy of the meter before changing the journal or committed state.
Malformed or out-of-order batches return 400 with no state, connection or journal
changes. Authentication failures return 401; browser-origin writes return 403.
Duplicate events remain accepted no-ops in accounting and may appear in the journal,
so replay is idempotent. `accepted` continues to mean submitted batch length.

A valid batch is appended and fsynced before publishing its staged meter. On an
I/O error, the server attempts to truncate and fsync back to the previous byte
length, keeps committed accounting unchanged, and returns 503. All subsequent
writes fail closed until restart, even if rollback succeeded. A failed rollback
or process/power loss can leave a partial or unacknowledged batch on disk; no
filesystem transaction across disk, memory and HTTP acknowledgement is promised.
Only one process may write a given journal. The collector's separate raw session
log remains the recovery source and is never deleted by this service.

Recovery: stop the collector and server; preserve copies of the journal and raw
session log. Check the journal with `node replay.mjs <journal.ndjson>`. If a torn
last record exists, recover a complete-record copy rather than editing the only
original. If the append outcome is uncertain, reconcile event IDs against the raw
session log before retrying. Replay ignores valid duplicate IDs. The viewer still
starts a fresh in-memory session on restart (it does not automatically restore an
old journal). To resume after a failed append, archive the old journal and start a
new viewer/capture session; use replay for the preserved session. Do not concatenate
captures from different sessions with reset clocks without reviewing their timing.
The server refuses to append to a journal lacking its final newline.

Staging currently copies the meter, including its deduplication sets and kill
timeline, per batch. This favors a small, reviewable correctness fix; long-session
memory and throughput should be measured on Windows before release.

### Event ordering and replay

Events require a nonempty string `id`, a known `kind`, finite nonnegative `t`,
and correctly typed fields for that kind. Owner IDs are strings or absent/null;
unknown optional telemetry fields are retained. Amounts must be finite and
nonnegative; explicit counts must be positive safe integers. Proc events require
`proc` and an attempt/activation `stage`; capabilities require a metric and boolean
availability. Unconfirmed activations continue to count as zero activations.

For **new** events, timestamps must be nondecreasing across and within batches;
equal timestamps are valid. Fully validated duplicate IDs or duplicate enemy
lifetime deaths are ignored before the ordering check and do not advance time,
allowing retries of earlier batches. IDs must be unique across the whole session.
All three engine entry points share this validation and accounting implementation.

`node replay.mjs <file.ndjson>` enforces the same ordering. For historical logs
with genuine arrival-order timestamp regressions, use
`node replay.mjs <file.ndjson> --legacy-order`. This explicitly preserves the old
min/max-time accounting in original file order; it does not sort, invent IDs,
repair malformed events or change any capture file. Full historical captures are
still absent from this checkout; only the existing 200-event sample is tested.

### Desktop authentication and game location

When the WinForms app starts its own server it creates a 256-bit token using
`RandomNumberGenerator`. The same `LOD_METER_TOKEN` is passed directly in the
environment of the owned Node server and collector, never in command-line
arguments or log output. The environment-token capture path does not persist a
configuration file. An existing externally owned capture continues to use its
existing configuration; the app does not take over its token. `server.mjs` no
longer prints a token. For a separately managed server/collector, provide the same
`LOD_METER_TOKEN` privately to both processes, or let `node capture.mjs` start its
own service using the existing ignored local configuration flow. Never commit
that configuration, tokens, raw captures or diagnostic logs. On Windows, protect
any legacy capture-config.json with the current user's filesystem permissions;
POSIX mode 0600 is used when creating it on platforms that support file modes.

Set `LOD_GAME_ROOT` to the directory containing GameAssembly.dll and
Legend of Defenders_Data. An invalid explicit override fails rather than selecting
a different installation. Otherwise discovery checks Steam under Program Files,
optional `LOD_STEAM_ROOT`, and Steam's libraryfolders.vdf libraries, then the
original E:/SteamLibrary location as a backward-compatible fallback. Both discovery
and capture use this resolver. Capture still verifies catalog hashes before
attaching. Game binaries and metadata are only read, never modified.

Windows validation remains required: compile both existing launchers, verify
WinForms layout, fresh-start token handoff without capture-config.json, existing
service reuse, start/stop/close process ownership, Steam library discovery, and
controlled live capture against game reports. Linux tests do not exercise Frida
attachment. Packaging a standalone executable still requires distributing the
existing Node runtime, Windows Frida native dependencies and application assets;
the C# launcher alone is not a self-contained distribution.

### Existing-service authentication and Windows CI

Desktop Start capture now performs a read-only authenticated `GET /api/auth`
before starting the collector or clearing its stop request. Token precedence is
the current app-owned server token, then `LOD_METER_TOKEN`, then a matching
localhost `capture-config.json`. Missing, blank, stale or mismatched credentials
fail with a recovery message. An explicitly configured bad environment token does
not fall back to another token. Redirects are disabled. Only a positively refused
connection allows the desktop or collector to start a server; HTTP errors,
timeouts and unexpected service responses do not cause replacement. A reused
server is never assigned to the desktop's owned-process handle.

The collector uses the same read-only authentication endpoint through
`capture-connection.mjs`, including when started directly. This helper is tested
without importing Frida. Authentication does not mark capture connected, append a
journal record or change combat accounting. Configuration URLs must be loopback
HTTP origins; redirects are never followed with a token. An older server without
`/api/auth` must be stopped by its owner and restarted using the updated source.
If a reachable service cannot be authenticated, provide its matching token via
the environment or local ignored configuration, or stop it yourself and retry.
No token is recovered from another process, logged or committed.

`.github/workflows/windows.yml` uses `windows-latest` and Node 22. It restores the
lockfile with `npm ci --ignore-scripts` (the tests do not need Frida's native install
scripts), runs `npm test`, compiles the existing single-file WinForms app using the
same .NET Framework references as the launchers, and runs
`test/DesktopAuthentication.cs` against that executable. The C# harness exercises
the actual desktop credential and authentication helpers with simulated HTTP;
it does not open WinForms or attach to the game. CI also replays the existing
sample in strict and legacy ordering modes and compares output. Compiled files
are placed in the runner's temporary directory. Interactive Windows lifecycle
and live-game validation remain separate manual checks.

## Phase 3 Windows ZIP packaging

The Windows x64 package workflow builds the existing WinForms source, bundles
Node 22.23.4 and locked Windows production dependencies (including the native
Frida binding), then tests a ZIP extracted into a path containing spaces and
Unicode. It publishes only the validated ZIP as the `LoD-Meter-windows-x64` Actions
artifact for 14 days; it does not create a release. Launch `LoD_Meter.exe` directly.
The native window starts the local viewer service without opening a browser or
automatically starting game capture. Bundled `runtime/node.exe` takes precedence
over system Node. Both the original Desktop layout and the extracted layout work.

Runtime writes now use `%LOCALAPPDATA%\LoD-Meter` (override with an absolute
`LOD_METER_DATA_DIR`). The service journal, collector raw logs/config/status/stop
control, desktop diagnostics and newly discovered runtime catalog use that data
directory. Assets load relative to the application, independently of working
directory. Capture uses an application-data catalog if present and otherwise the
bundled catalog; game hash verification is unchanged. Saved reports similarly
prefer application-data reports, then the existing read-only asset. The historical
`viewer-server.mjs` entry point delegates to the same service and data paths.

The packaged README includes installation, capture, migration and troubleshooting.
Private saved history and real capture excerpts are excluded from the ZIP, with
an explicitly empty history asset for a fresh installation. Repository reports,
capture samples and catalog remain untouched. `node migrate-data.mjs <old-folder>`
copies historical recordings/logs into a dated application-data imports directory,
and copies reports only if no destination report exists. It does not delete
originals, merge journal sessions, migrate tokens or silently trust an old catalog.
The desktop can still read legacy configuration beside the app when reusing an
existing service, but all newly generated state belongs in application data.

Windows packaging checks load Frida's actual Windows x64 native binding without
attaching, verify every content hash and required asset, exclude game/private
files, replay the existing sample using bundled Node, start the real extracted
WinForms executable with a different working directory and restricted PATH,
verify service readiness/authentication, close the real window and check owned
service shutdown, and verify externally owned services survive app shutdown even
with missing or mismatched credentials. The install tree is denied writes for
lifecycle checks. Interactive UI, real collector stop/detach and game comparisons
still require manual Windows validation; CI does not claim live capture success.
