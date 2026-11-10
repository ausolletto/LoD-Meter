# Skill and gear synergy research checkpoint

Updated 2026-11-10. Resume here; do not repeat configuration extraction.

## Scope and completed artifacts

This session writes only `research/skills-synergies/`. The five requested deliverables are present, accompanied by `SCHEMA.json`, reproducible builders, bounded offline native evidence, and validation results. Shared research, active saves, live captures and DPS code were not modified. The supplied workspace is not a Git checkout; no commit was made.

- 71 numeric unit definitions, including heroes, towers, Captains, support gems and active turrets.
- 195 skill-group entries with every configured level, maximum row, star operations and exact source pointers. This is configuration coverage, not complete native activation coverage.
- 98 configuration-linked equipment effects with category/pool joins, candidate carriers and main/substat pools. Final runtime equip legality remains the other session's responsibility.
- 30 findings: 20 Confirmed, 6 Inferred, 3 Unverified and 1 Contradicted. Labels apply to each stated claim's scope.
- 12 combinations or conflict checks prioritized for testing, without predicted DPS rankings.

## Primary evidence and validation

GameAssembly.dll SHA-256:
`0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`

Metadata SHA-256:
`730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`

The source manifest in each main JSON preserves hashes. All addresses are RVAs. Existing decoded functions are referenced in `research/native-functions.json`; newly needed bounded helpers are in this directory's `native-offline.json` and readable `.txt`. Offline decoding copied on-disk bytes into a separate helper process for disassembly; it did not attach to or execute game code.

`validation.json` passes 10 artifact consistency checks: 2,740 distinct source pointers, 66 native reference ranges and 36,691 instruction bytes across 57 referenced native functions. `native-validation.json` separately validates this session's newly decoded evidence. These checks establish artifact/source identity, not observed gameplay behavior. No live experiments were run.

## High-value results to preserve

- Rend 100008 and Paralysis 100013 are sequential incoming multipliers on the inspected path (SYN-001).
- Command Aura 20000441 has type-0 row restrictions; current configuration contributes 75 attack/crit points per eligible copy (SYN-002).
- Radiant Combat 20000465 uses uncapped normal crit deterministically. Captains 3001–3004 have a supported route; Archangel 3005 / 300501 is fixed and excluded (SYN-003–005).
- Time Bard active 100601 filters recipients to occupied type-0 hero slots, excluding Captains (SYN-006).
- Hen Gen 101802 caps its own crit contribution, while the uncapped crit getter adds Command Aura separately. Full pairing redundancy is unsupported (SYN-007/008).
- Summon gear pools add per eligible copy; flag bonuses have separate spatial conditions (SYN-012–015).
- Molten Core's initialized slow-like ID set contains Freeze 100011 and Chill 100005, plus keyword matches; the helper removes these before its extra fire hit (SYN-019).
- Flat remaining-time subtraction differs from the ordinary 20%-of-base cooldown-duration floor (SYN-030).

## Next work, without restarting completed extraction

1. Resolve actual skill-level availability: 53 entries exceed a simple base-plus-star-operation count, including auxiliary candidates. Do not silently assume maximum table rows are reachable.
2. Trace remaining per-skill native activation and stat consumers. Most catalog entries deliberately retain Unverified runtime behavior.
3. Resolve Hen Gen accumulator update/reset and element-conversion coverage, Time Bard passive 100602 registration/stacking, and all consumers of the Thunder Spirit Link multiplier.
4. Trace summon producer IDs, owner inheritance, count/replacement caps, and flag recipient coverage.
5. Verify status-removal ordering, Rend cap/extra resolution, poison detonation retention, and conditional proc callback counts. Never infer universal recursive procs.
6. Join the equipment-legality session by numerical namespace/ID, then coordinate controlled live trials using the matrix telemetry contract. Do not change active captures from this scope.

Exact outstanding questions, native references and proposed resolving tests are in `UNVERIFIED_INTERACTIONS.md` and the corresponding finding records.

## Reproduction

From the project root, run these sequentially after a deliberate evidence change:

```powershell
node research/skills-synergies/build-findings.mjs
node research/skills-synergies/validate-findings.mjs
```

The builder uses the existing source files and archived localization identified in its manifest. Localization supplies names and design wording only. To investigate a missing helper, first search both existing native catalogs; use `show-native.mjs` before adding a narrowly scoped offline decode. Rerun `validate-native.mjs` after changing the offline evidence, then rebuild and validate the deliverables.
