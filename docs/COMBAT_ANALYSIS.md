# Combat Analysis V1

A reporting layer in the existing standalone WinForms application. It consumes accepted events; it never creates damage, changes kill credit, activates research observers, or edits the save.

## Use the desktop application

1. Extract the entire Windows x64 ZIP to a writable folder. For this installation, use G:\LoD-Meter\Applications. Keep the bundled `app` and `runtime` directories beside `LoD Meter.exe`.
2. Open the EXE. Select **Combat analysis → Import save…** and choose the latest exported `save.sqlite` after closing the game. The importer reads the original only as bytes, rejects active WAL/journal files, checks source hashes, validates SQLite integrity on an isolated temporary copy, and removes that copy. Imported references are private JSON files in the application's Data directory. TEMP/TMP for child processes are scoped to Data/runtime-temp.
3. Select **Replay recording…** and open the existing raw recording or journal. No browser, game process, system Node, or attachment is needed. Importing a new reference after opening a replay recalculates that replay's match. Start/stop capture and all existing tabs retain their prior behavior; the import control is disabled during an owned capture.
4. Overview shows existing damage/DPS/kills/duration, final recorded interval status, last recorded killer, and all ranked preset candidates. Hero statistics and Critical hits show readable names and unknown coverage. Combat history offers kills or critical flags, hero and elapsed-time filters, 200-row pages, and selected-event evidence. Save reference lists all presets, saved slots, equipment UIDs, orange skills, exact raw main/substats, support gems, and separate treasure presets.
5. **Export analysis** saves the current combat report locally. It contains private event details. Do not commit exports, imported references, saves, or private recordings.

## Accounting and evidence contracts

- `Meter.ingest` forwards only accepted events to `CombatAnalysis`. All previous accounting fields remain unchanged. Duplicate deaths follow existing enemy-lifetime/event deduplication. Session isolation uses the existing Phase 4 identity validation.
- Last kill is the chronologically latest accepted death, with recorded delivery order breaking equal-time ties. Its owner is shown only when `creditConfirmed` is true and the owner is a hero ID. A final unknown-owner death remains unknown: the UI never substitutes an earlier known killer. Kill source/skill requires explicit `sourceVerified`; temporal proximity is not proof. Kill credit is not currency ownership.
- Critical flags come only from the existing verified `crit_observation`/HP-loss join. Session, hit, attack, enemy lifetime, route, owner and hit time must match, as enforced by the existing telemetry layer. No damage is added. Legacy boolean crit fields are not promoted to the new verified-evidence metric.
- Observed hits use the existing per-unit accepted damage-hit counts; split damage contributes to the corresponding per-unit denominator but does not invent per-owner critical flags. Consequently, summing per-unit hit counts is not necessarily the count of distinct raw HP-loss events.
- Known critical rate = verified critical / known flags. Coverage = known flags / observed per-unit hits. Unknown = observed hits minus known flags. Critical damage is actual HP loss on those verified hits, not incremental crit bonus damage. No-hit units have unavailable rates. A full rate is only exposed for recorded hits when all are known, there are no pending flags/losses, and a complete manifest exists; unsupported/unobserved attack routes remain outside that claim.
- Final-interval coverage requires a completed/stopped complete session manifest and no reported loss. Older captures without final manifests remain unknown. Incomplete recordings retain their incomplete status. This establishes the recorded interval only, never events after the collector stopped.
- Kill history retains the latest 20,000 chronological kills; critical history exposes the latest 20,000 joined flags. Exact total counts and omitted-row counts are explicit. Aggregates use all accepted events. Ordering is monotonic event/hit time, not receipt time or wall-clock UTC. Filtering does not turn an incomplete history into complete coverage.

## Save matching

Every saved hero preset is imported independently of the currently selected preset. IDs observed in accepted damage, allocated damage, confirmed deaths, proc or recovery events are compared with each saved roster. Candidates show matched IDs, unmatched recorded IDs, and saved-but-unobserved IDs. A unique zero-conflict candidate with at least three observed IDs is **likely**, never confirmed. Ties are ambiguous; conflicting or sparse evidence remains partial/unavailable. The agreement ratios are not statistical probabilities. Source modification time and SHA-256 are retained.

Reference-only units are included in the likely roster's crit table with unavailable measurements, not fabricated damage. A later save cannot establish historical equipment, orange effects, formation positions or treasure selection. Hero and treasure preset indices are not assumed to be linked. Config IDs and original names accompany archived English reference labels; equipment descriptions are not native runtime proof.

## Validation

- Deterministic tests cover late/duplicate events, unknown final killers, equal-time ordering, delayed/orphan crits, legacy/missing coverage, session isolation, bounded histories, ambiguous matches, silent units, exact decimal save values, integrity/WAL rejection, source preservation, and live/replay consistency.
- The package self-test constructs the real WinForms controls and verifies last-kill naming, crit/history binding, hero/time filters, existing reports, and owned-process lifecycle safety offline. `LOD_RENDER_PREVIEW=1` renders actual controls; optional `LOD_RENDER_RECORDING` and `LOD_RENDER_SAVE` are private local test inputs, never CI fixtures.
- Commands: `node scripts/run-tests.mjs`; `npm run test:diagnostics`; the existing three additional archive diagnostic tests in `.github/workflows/diagnostics.yml`; `./Desktop/build-desktop.ps1` on Windows. CI runs Node 22/24 plus Windows packaging. Distributed test builds bundle Node 22.21 or newer.
- Historical preservation is checked with `scripts/compare-historical.mjs`, against the installed 0.6.1 baseline and both original captures totaling 2,600,347 events. Private research recordings are validated locally only; CI uses synthetic events and already-versioned excerpts.

## Local acceptance evidence

The 46,750-event Phase 5.2 capture replays identically to the prior package and to its journal. The final recorded killer is Dragon Mom (1014), supported by the recorded lethal-attacker mapping. Exact event identity and time remain in the private local validation report. Skill/source is unavailable. Verified flags: 5,739; critical: 5,659; noncritical: 80. Unsupported hits remain unknown.

Against the latest save reference, Preset 8, **V15 Maximum Wave Push | Zeus Thunder**, uniquely contains all 16 observed identifiers (including recovery/proc evidence). Hero 4012 is saved but unobserved. The 15 combat-damage/death identities alone also uniquely support Preset 8. Equipment and historical support deployment remain unverified. Older recordings can be partial matches against this later save; the importer does not retrofit their gear.

No new native hook, attachment, production reward activation, game/save modification, automatic Diamond cost, merge, or release is part of this change.

## Open offline files at launch

`"LoD Meter.exe" --save "PATH_TO_LATEST_SAVE.sqlite" --replay "PATH_TO_RECORDING.ndjson"` imports the read-only save and opens the replay after constructing the normal desktop window. Optional `--data-dir` chooses the private data folder. These options never invoke capture. Missing/invalid inputs fail visibly; no fallback to an older save occurs. A unique private `offline-startup-*.json` receipt in Data records the loaded identities and UI summary.

See [Combat coverage and kill ownership](COMBAT_COVERAGE.md) for physical-hit denominators, per-route gaps, unresolved deaths and the disabled offline terminal-correlation prototype.
