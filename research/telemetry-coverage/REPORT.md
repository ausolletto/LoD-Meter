# Telemetry coverage for 38 prepared protocols

Prepared 2026-11-10T03:18:09.191Z. No game access, native calls, live-capture reads, hook execution or changes to another session's files.

This is an offline capability audit of the saved generic collector, schema and selected archived sample fixtures. It does not assess test completion. HR01/HR02-specific evidence and running collectors are deliberately excluded. A gap below means a gap in the audited generic producer, not a conclusion that another session lacks the evidence.

## Findings

- Actual positive enemy HP-loss events and optional actual resource-recovery deltas are emitted. Recovery includes observed zero and unit/system source notes.
- Per-call resource before/after values are read internally but not emitted. Requested per-item pieces, resource maximum and spending are missing from those events.
- Proc runtime checks are batched; synchronous positive-damage calls are the limited success signal. No complete delayed scheduling, timer mutation or negative-outcome stream is emitted.
- Castle defense polling contains global DR points/rates, not contributor lifecycle, chosen per-hit pool or before/after Castle damage. Specialized HR01 coverage is not evaluated.
- Reward, explicit pause/encounter, identified boss vitals and control outcomes have consumer/schema support but no emitter in the audited generic source.
- Poison credit and captain-owner fields improve selected ownership observations, not complete status/summon lifecycle or all-source ownership.

All 38 tests are indexed against their exact required-signal text (298 requirement rows). None of the entire original protocols is established as fully supported by the generic collector alone; this does not mark another session's trials incomplete.

## Read the checklist

“Recorded” below means an explicit saved-source producer or manifest field, conditional on hook compatibility. “Partial” includes static saved setup where the protocol requires runtime context. “Not recorded” includes internal-only values and consumer-only schema kinds. Counts are requirement rows, not a quality score or completion percentage. All protocols also require provenance, trial controls and loss review.

| Test | Protocol | Recorded requirements | Partial | Not recorded | Test-specific missing context |
|---|---|---:|---:|---:|---|
| CASTLE-01 | Single deployed hero contribution | 0 | 2 | 5 | Bind exactly one deploy/bench action to one contributor transition; HR01-owned evidence not inspected. |
| CASTLE-02 | Second hero and carrier swap | 0 | 2 | 5 | Record unchanged loadout and the two carrier IDs across swap; do not infer eligible registration from saved UIDs. |
| CASTLE-03 | Tower contributor eligibility | 0 | 2 | 5 | Runtime tower class/component and lifecycle transition needed, not only configType. |
| CASTLE-04 | Captain and cannon eligibility | 0 | 2 | 5 | Captain and cannon must be separate trials with actual runtime class and contributor keys. |
| CASTLE-05 | Summon lifecycle eligibility | 0 | 2 | 5 | Spawn/despawn identity and owner-to-contributor relation are absent from the general sampler. |
| CASTLE-06 | General versus melee/ranged branch | 0 | 2 | 5 | Actual incoming attacker flags and chosen pool must be bound to each Castle hit; reserved HR01 review. |
| CASTLE-07 | Elite/Boss precedence | 0 | 2 | 5 | Unequal special pools and observed classification are necessary controls; defense snapshot alone is insufficient. |
| CASTLE-08 | Diminishing returns and high points | 0 | 2 | 5 | Record exact input pool values and native arithmetic result for each trial; do not derive a full incoming route from helper output. |
| CASTLE-09 | Fractional rounding and tiny hits | 0 | 2 | 5 | Exact intermediate float values or bit representations must accompany per-hit IDs; formatting precision is not a rounding test. |
| CASTLE-10 | Full-preset contributor audit | 0 | 2 | 5 | All ten saved presets are available statically; the actual active runtime roster and contributors must be captured per trial. |
| RESTORE-01 | Single critical basic hit | 1 | 5 | 3 | Need known crit flag, depleted Castle HP and actual resource boundary values for a positive-heal trial. |
| RESTORE-02 | Noncritical and skill controls | 1 | 5 | 3 | Record skill/basic context and known critical status independently; source label alone is not a verified skill ID. |
| RESTORE-03 | AoE frequency | 1 | 5 | 3 | Bind all target impacts to the same root/AoE attack to compare one versus three targets. |
| RESTORE-04 | Same versus fresh volley | 1 | 5 | 3 | sameVolley argument and stable shared restore-state identity are not emitted by the production collector. |
| RESTORE-05 | Flat and percentage recovery pieces | 1 | 5 | 3 | Separate flat/percentage requested components before resource capping; total actual delta alone is insufficient. |
| RESTORE-06 | Multiple affixes and copies | 1 | 5 | 3 | Identify per-item roll UID and allowed invocation count before interpreting duplicate affixes. |
| RESTORE-07 | Rapid Fire child | 1 | 5 | 3 | Rapid Fire checks are batched; observe successful enqueue and child firing with origin ID. |
| RESTORE-08 | Chain child | 1 | 5 | 3 | A chain owner scope does not identify its originating attack or determine restoration eligibility. |
| RESTORE-09 | Ice Rift child | 1 | 5 | 3 | Ice Rift wrapper/suppression scope presence is not an eligibility-guard outcome. |
| RESTORE-10 | Summon critical control | 1 | 5 | 3 | Explicit summon owner is available on selected hit routes, but summon instance/root attack and known crit are needed. |
| RESTORE-11 | Tower basic hit | 1 | 5 | 3 | Verify runtime tower carrier and its actual basic-hit source; saved class is only setup evidence. |
| RESTORE-12 | Cannon basic hit | 1 | 5 | 3 | Verify cannon carrier/gear support and actual fired/hit sequence; do not assume hero behavior applies. |
| RESTORE-13 | Immune, miss and zero damage | 1 | 5 | 3 | A missing positive damage event cannot distinguish miss, immunity, zero or skipped callback. |
| RESTORE-14 | Cap-limited and full-resource requests | 1 | 5 | 3 | Recovery zeros are recorded, but request/max/before/after are needed to distinguish full cap versus other zero outcomes. |
| RESTORE-15 | Mana spend and regen overlap | 1 | 5 | 3 | Passive regen has source notes; spending needs a separate actual cost event and resource boundaries. |
| RESTORE-16 | Auto skill and delayed effects | 1 | 5 | 3 | Auto/delayed success, failed casts and inherited contexts require exact child/cast identities and cooldown state. |
| GEAR-01 | Radiant Combat and Time Bard | 1 | 4 | 2 | Crit-rate-scaled reduction versus chance-based wording requires actual timer mutations and cast results, not proc checks. |
| GEAR-02 | Command Aura and Hen Gen | 1 | 4 | 2 | Need actual row/aura recipients and Attack/Crit before/after; static slots alone cannot establish redundancy. |
| GEAR-03 | Thunder Mark and Spirit Link | 1 | 4 | 2 | Mark counters, true component and actual paralysis outcome require dedicated transitions. |
| GEAR-04 | Paralyzing Strike eligibility | 1 | 4 | 2 | Shock prerequisite and confirmed status application/immune outcome must be recorded separately from TryProc entry. |
| GEAR-05 | Moonlit Reverie and Rend | 1 | 4 | 2 | Record tick identity versus stack change to distinguish an extra tick from a newly applied Rend stack. |
| GEAR-06 | Fire/Poison interactions | 1 | 4 | 2 | Poison credit shares partly cover damage ownership, not full status snapshot/detonation/retention/true conversion. |
| GEAR-07 | Summon Frenzy duplicate stacking | 1 | 4 | 2 | Need summon instance inherited stats and one/two-copy setup revision; owner damage alone cannot prove inheritance or stacking. |
| GEAR-08 | Advanced Summoning with Frenzy | 1 | 4 | 2 | Count/lifetime/replacement and Archangel membership/range/expiry require state transitions, not only damage events. |
| GEAR-09 | General retrigger matrix | 1 | 4 | 2 | One parent/child graph per numeric effect must include attempted, scheduled, canceled and non-damaging results. |
| RIFT-Fallen-Angel | Fallen Angel | 0 | 5 | 2 | Preserve actual monster/dungeon identity and invulnerability windows; duplicate English names do not identify the runtime boss. |
| RIFT-Pirate-King | Pirate King | 0 | 5 | 2 | Record ship/boss lifecycle or replacement identities and award cause without inferring phase behavior from descriptions. |
| RIFT-Prime-Demon | Prime Demon | 0 | 5 | 2 | A comparison before/after60s needs actual game elapsed time, termination and add/boss partition, not only capture duration. |

## Cross-cutting gaps

- **G01: Causal attack/child/projectile IDs and trial markers** — Must distinguish root attacks, same-volley children and delayed callbacks; event IDs or flush timestamps are not substitutes. Affects 38 prepared definitions.
- **G02: Runtime setup and actual state snapshots** — Saved presets provide controls, not runtime application or aura membership. Affects 38 prepared definitions.
- **G03: Recovery request components, cap values and resource spending** — Actual deltas are useful but cannot identify all trigger/cap/cost rules. Affects 16 prepared definitions.
- **G04: Castle lifecycle and per-hit classification evidence** — Reserved for HR01 review. These are generic-producer gaps, not assertions that HR01 lacks its own observations. Affects 10 prepared definitions.
- **G05: Eligibility, effect success and explicit negative outcomes** — Checks, damage-producing calls and missing damage are not complete eligible/success/immune counters. Affects 25 prepared definitions.
- **G06: Cooldown and ICD timer changes** — Needed for Radiant Combat/Time Bard and auto-skill interaction interpretation. Affects 10 prepared definitions.
- **G07: Status and summon lifecycle/ownership state** — Partial poison credits/summon owner scopes do not cover stack/cap/expiry/inheritance/replacement. Affects 12 prepared definitions.
- **G08: Diamond award mutation and causal chain** — No award emitter in audited files; reward schema, deaths and gain visuals are insufficient. Affects 3 prepared definitions.
- **G09: Identified boss, encounter elapsed time and terminal outcome** — Monotonic capture time is not a complete game clock or identified-boss event stream. Affects 3 prepared definitions.

## Compatibility and known conflicts

- Windows x64 and matching IL2CPP build/signatures/layout for optional hooks.
- Research-only stack offsets require matching instruction bytes, not transfer to a new build.
- Source hashes describe saved files, not active collector code already loaded in memory.
- Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index.
- Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures.
- No loss events does not establish that every relevant path was covered.
- Source/element labels may be inherited; a source name is not a complete set of normal/direct/copy/summon flags.
- Per-event capture IDs and enemy lifetimes do not supply a causal attack/projectile/scheduled-child graph.
- Raw saved affix values/IDs are controls, not proof of deployed stats or actual recovery. Numeric namespaces are retained in the JSON.
- No current live installation is asserted from saved code. Optional methods and stack guards must match the target build before a future experiment.

## Files

- checklist.md: one section per test, exact requirements, available fields, missing signals and source references.
- coverage.json: structured full report, cases, classifications, compatibility, native entry references and configuration namespace matches.
- signal-catalog.json: reusable atomic signal definitions and source/line/hash evidence.
- sample-field-inventory.json: fields actually present in the selected archived fixtures.
- proposed-contracts.json: proposed coordination fields only; nothing implemented or installed.
- validation.json: coverage/JSON/source-preservation checks.

No mechanics database, production source, active save, live recording, HR01/HR02 artifact or shared checkpoint is changed. Build script: `node research/telemetry-coverage/build.mjs` (filesystem reads only except outputs in this directory).
