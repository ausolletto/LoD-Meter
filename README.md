# Approved Windows updater implementation (review candidate)

The existing WinForms/Node/Frida app now includes managed Stable/Beta updates. See [updater setup, safety and migration](docs/UPDATER.md) and [PR baseline reconciliation](docs/UPDATER_BASELINE.md). This branch is not an approved release; no installed application is changed. Windows tests and the preview test kit are built by `updater-windows.yml`.

# DPS meter 0.6.1

See [0.6.1 release notes](RELEASE_NOTES_0.6.1.md) for verified mechanics and reconciliation reporting. The research snapshot is maintained on a separate research branch.

# Current development update (2026-11-10)

Version 0.5.0 adds reference-style expandable damage reports, per-effect activity, compact/always-on-top controls, and captured Castle/Boss DR. CC landing and immunity require confirmed outcome events; proc checks are never substituted for those events. Old recordings retain their totals and show unavailable defense until a defense observation exists.

Portable Windows app: build with `powershell -NoProfile -ExecutionPolicy Bypass -File Desktop/build-desktop.ps1`, or download the ZIP artifact from the Windows desktop package workflow. Extract the complete ZIP and open `LoD Meter.exe`. Node/Frida are bundled; recordings and settings stay under `Data/` beside the EXE. The existing desktop source is extended with game-folder selection, isolated start/stop, recording access and replay. See [Desktop/README.txt](Desktop/README.txt).

This working copy preserves the supplied application and captures. See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) for the repository audit and staged plan, [SIMULATOR.md](SIMULATOR.md) for the partial prediction model, and [EVENT_SCHEMA.md](EVENT_SCHEMA.md) for evidence requirements.

- Run `npm test` for executable regression tests, including the versioned real-event excerpt. The original baseline discovered zero tests. GitHub Actions runs the suite on Node 22 and 24 without attaching to the game.
- Run `npm run benchmark -- "path/to/capture-2026-11-09T22-33-36-152Z.ndjson"` to verify the full historical capture and the supplied 325.3-second benchmark. The full journals remain local; their hashes are recorded in `captures/manifest.json`. Without a path, the command looks in the current directory.
- Run `npm start` for the existing browser viewer, or use the existing launcher under Desktop. Restart from this working copy to use these changes; an already-running service is not replaced.
- Run `node capture.mjs` for the existing build-guarded live pipeline. New optional attribution scopes are installed only when their runtime signatures match. Each new capture receives a `.session.json` metadata file. Raw captures stay append-only.
- Run `node replay.mjs capture-file.ndjson` for streaming replay; snapshot fields remain at the output root, with recording metadata alongside them.
- `benchmarks/regression.json` records reproducible live/replay totals. `benchmarks/preservation.json` verifies both historical journals against the original checkout.
- `benchmarks/live-smoke.json` records a five-second native attach/stop smoke test: all optional hooks installed, no agent errors or dropped events, **no damage occurred**. Active-combat attribution validation remains pending.
- Original capture: no crit flags, restoration, rewards, pauses or encounter boundaries were emitted. Missing observations remain null. Historical unknown ownership is not retroactively assigned.
- Local, untracked `data/save.sqlite` is a consistent snapshot of the current save; `data/game-data.json` contains actual installed wiki rows. These files and `benchmarks/save-comparison.json` are excluded from GitHub. Follow SIMULATOR.md to prepare your own inputs. Existing scenario files are preserved when preparing model data. The complete equipped-team simulator is still pending formula verification.

The original notes below are retained as historical documentation; their disconnected-capture descriptions predate the live bridge.

---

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

## Research integration

See INTEGRATION_REPORT.md, RESEARCH_MASTER_INDEX.md, VALIDATION_REPORT.md and MECHANICS_CONFLICTS.md for the consolidated evidence and limits. Application sources and tests follow the authoritative codex/dps-meter-0.6.1 branch; research snapshots do not replace its collector, attribution, reporting or packaging code.

npm test preserves the release's explicit offline test runner. npm run test:diagnostics runs isolated research arithmetic/mock checks. Avoid unrestricted node --test discovery because legacy research filenames include live utilities.

research/mechanics-registry.json indexes source findings without enabling optimizer rules. HR02 telemetry remains unapplied and requires separate adapter validation and authorization before activation. Whole-hit damage order, recursive proc eligibility, Fire Mark attribution, immediate callers and unpaired routes remain unresolved.

## Live Farming Tracker

The Farming desktop tab adds Gold/min, Diamonds/min and EXP/min, session totals,
rolling 1-minute/5-minute rates, source breakdowns and selectable hourly projection
bases. It fits the existing compact mode and uses the same recorded events and
replay engine as DPS. Unsupported resources display **Unavailable**; historical
recordings do not acquire invented rewards.

**Native reward capture is not yet verified and stays disabled.** The IL2CPP
investigation found grant/drop candidates but not a fully verified terminal award
stream for all three resources. Rift non-lethal diamond awards and Treasure Realm
source mapping remain unresolved. No new live interceptors or hash bypass are
installed. See [reward evidence and local validation](docs/FARMING_CAPTURE_VALIDATION.md)
for precise findings, event contracts, pause/session policy and required local
runtime checks. Synthetic tests and Windows UI self-tests are not game results.
