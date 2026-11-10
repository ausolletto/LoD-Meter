# Development plan and baseline audit

Working copy of `C:/Users/theod/Documents/Codex/2026-11-09/new-chat-3/LoD-Meter`.
The original checkout and both historical NDJSON journals are preserved.

## Baseline (2026-11-10)

`node --test` before changes: exit 0, **0 tests discovered**. No test script exists.
Validation JSON files describe previous manual checks; they are not executable tests.

Capture path: build SHA-256 guards in capture.mjs → observational Frida
live-agent.js → SimpleEnemy.ProcessIncomingDamageHit pre/post clamped HP delta,
excluding nested losses on the same target → append-only session journal →
authenticated localhost POST → Meter → browser / Windows Forms viewer.
No synthetic damage generator was found. Existing logs contain that HP-loss basis.
This verifies source provenance, not completeness or agreement with the game report.
Do not attach new hooks automatically or enable the game's debug logging.

Findings: replay reads whole large journals; three duplicated engines may diverge;
unknown recovery is exposed as zero; captures have no encounter or pause boundaries;
source labels are often unknown; old records lack the evidence to assign unknown owners.
Crit logging is hooked, but whether the game calls it is a runtime question.
Recovery methods mentioned by README are absent from the captured DPSManager catalog.

## Incremental implementation

1. Add executable regression tests and unify engine entry points. Preserve live totals,
   deduplication, lethal-attacker credit, proc checks, rolling shares and saved reports.
2. Stream replay, audit real journals, pin content hashes and measured benchmark results.
   Add owner/source/element/encounter diagnostics, null observability, explicit pauses.
3. Improve future attribution using **catalog-verified argument names/types**:
   SummonTreasureDamageRuntime.ApplyHit owner, and synchronous debug source contexts.
   Preserve unknown ownership and conflicts; never infer an owner from unit damage shares.
   Test hooks with a mocked Frida runtime; native live validation remains separate.
4. Read SQLite strictly read-only; extract actual installed wiki hero/skill data.
   Implement a finite-horizon expected-damage simulator for explicit effective-stat
   scenarios. Support only verified simple direct-damage skill rows. Saved level,
   equipment, stars, passives and talents are inputs/context, **not** sufficient proof
   of the complete runtime stat formula. Missing effective stats stay unavailable.
   Compare supported predictions with measured unit/source/element/encounter totals;
   report missing coverage rather than fitting unknown mechanics to measured DPS.
5. Add recording/session manifests and Rift metric contracts. Diamonds/min requires
   actual reward events; boss/Castle HP and survival need explicit telemetry. Estimate
   time-to-boss-kill only from observed boss damage; do not invent a risk probability.

## Remaining runtime research

Validate new optional hooks in a controlled fight against the game's report. Resolve
multi-owner DoT stack shares and delayed orange skills using lifetime/instance evidence.
Discover actual Castle restoration, reward, encounter and pause callbacks. Capture
effective stat snapshots and verify progression, mitigation, cooldown, summon and
orange-skill formulas before claiming a complete equipped-team combat prediction.

## Implemented and verified

- 15 executable tests pass (baseline: zero). HTTP authorization, atomic batch
  validation, journal/replay equivalence, aggregation, duplicate filtering,
  pooled deaths, rolling kill shares, pauses, null observability, catalog hook
  signatures, read-only SQLite, direct prediction arithmetic and Rift samples.
- Full capture regression: 1,373,708 accepted events; exact original per-unit
  damage/DPS and totals; SHA-256 pinned. Both original journals remain byte-identical.
- The first 325.3-second window reproduces the user's benchmark rounding:
  491.147831541B total, 18.741934692B unknown, Dragon Mom 107.493922047B,
  Cryomancer 105.397758296B, War Giant 71.950970235B, Dragon Gun 54.706269158B,
  Frostbone 49.239359602B.
- Optional summon-owner, lightning-source and status-label hooks installed in a
  five-second native smoke test: 22 total hooks, no agent errors, no losses.
  No combat occurred, so this does not establish improved active-combat attribution.
- Shared engine entry points, streamed replay with hashes, recording manifests,
  evidence breakdowns in the browser, read-only current save snapshot and actual
  installed wiki extraction are implemented.
- Partial direct-damage scenario simulator and comparisons by unit, source,
  element, encounter and matched cell are implemented. Real equipped predictions
  remain null until independently verified effective stats are supplied. No accuracy
  claim is made for the complete equipped team or specialized skill mechanics.
- Rift aggregation accepts actual reward/health evidence; the current agent does
  not emit it. Diamonds/min, boss/Castle HP, survival and risk remain unavailable
  in existing captures. Probability of boss kill is not modeled.
