# Mechanics research publication

Snapshot: 2026-11-10T02:15:07.532Z. Branch: research/mechanics-checkpoint-2026-11-10. Base: 43f18de710a95b23d91d51b3d72cc0eb0a05b516. This publication preserves the base DPS meter files and history. Source workspace and other sessions' outputs are not rewritten.

## Resume index

- Aggregate: RESEARCH_CHECKPOINT.md, RESEARCH_PROGRESS.json, MECHANICS_EVIDENCE.json, HIGH_REASONING_TASKS.md. These historical aggregates are supplemented, not silently reconciled.
- Latest HR01: research/hr01-session-20261110/checkpoint.json, findings.json, REPORT.md and flame-success-result.json. Treasure31→group30000031→summon7003 was captured; two objects had six component samples,12 pool-preserving creation calls and no nested contributor callbacks. Zero self-contribution remains inferred and calculatorSafe=false. Eight focused tests pass.
- Synergies: research/skills-synergies/CHECKPOINT.md, SYNERGY_MATRIX.json, HERO_SKILL_COMPATIBILITY.json, ORANGE_GEAR_INTERACTIONS.json, HIGH_VALUE_COMBINATIONS.md and UNVERIFIED_INTERACTIONS.md. Existing validation covers10 artifact/native checks; liveExperimentsExecuted=0.
- Damage order: research/hr02-investigation/FINDINGS.md, evidence-ledger.json, native-evidence.json, HR02_INTEGRATION_HANDOFF.md, TELEMETRY_AND_VALIDATION.md. Proposals remain unapplied; missing branch/state/HP-write telemetry is retained as a blocker. Publishing these existing files does not start further HR02 research.
- Gear description conflicts: research/gear-description-conflicts/REPORT.md and catalog.json.
- Telemetry: research/telemetry-coverage/REPORT.md and coverage.json.

## HR01 next controlled test

The successful Flame Gem capture and the latest read-only save still showed31 in fifth slot despite reported restoration. At the saved checkpoint, ID2 restoration was unverified. Out of combat, restore Gilded Coin Pouch2 in fifth slot, wait10seconds, then run one fresh battle for15seconds with other settings fixed. A fresh HR01 observer must be confirmed running before this test; saved observer timestamps are historical. Check TryGetEquippedSlot31=false and no FireGem queue request. Other summon families, rarity1 parent-enhanced/rarity2 live cases and a damaged-Castle maximum-HP transition remain unresolved.

## Reproduction and omissions

Run the self-contained HR01 fixtures from repository root:

`node --test research/hr01-session-20261110/validate-components.test.mjs research/hr01-session-20261110/validate-flame-success.test.mjs`

No game binaries, save databases, personal inventory/preset exports, credentials or raw NDJSON combat streams are included. Bounded component/caller fixtures are included for these tests. Some older research scripts require excluded raw captures, source archives or a locally installed matching game build; those limitations are intentional. Do not run research fixture builders indiscriminately: several replace prior aggregate files.

RESEARCH_PUBLICATION_MANIFEST.json lists source and publication hashes, redactions and omitted candidates. Build hashes, numeric game IDs, RVAs, exact relative source references, conflicting observations and verification labels are retained. Existing validation reports are archived results, except the HR01 tests and publication integrity checks rerun for this snapshot.
