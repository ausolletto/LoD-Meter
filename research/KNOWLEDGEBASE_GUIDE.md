# Knowledgebase guide

Current refresh: [Steam 26812576](patches/steam-26812576/UPDATE.md). Use the `current.*` findings for newly consolidated bounded evidence and inspect their confidence. The older atlas and prior-build observations remain historical. No new live test accompanied this refresh.

Read CURRENT_BUILD.json first. Its database hash must match the file you query. Verify the installed files with the manifest before treating a finding as current. A matching game name or unchanged method name is insufficient.

## Build 26682698 refresh

Current configuration is rebuilt from the installed update. Archived mechanics, native methods and observations retain their source-build scope; do not interpret their preserved confidence as current-build verification. Read mechanics-atlas/BUILD_COMPATIBILITY.json and patches/steam-26682698/NATIVE_REVALIDATION.json for the independent narrow checks. Historical reference gaps remain listed in validation reports. Eleven reward/accounting slugs exist only in the preserved baseline index; use query.py --baseline --mechanic SLUG or query.py --baseline --search Gold. ARCHIVE_COVERAGE.json lists them explicitly. The baseline flag still verifies the original database hash and labels its results historical.

The historical atlas is validated explicitly with: python research/mechanics-atlas/validate.py --baseline-manifest research/mechanics-atlas/BASELINE_BUILD.json. Use the same flag for node research/mechanics-atlas/validate_enemy_wave_scaling.mjs. Current config/diff validation is separate.

## Read-only queries

From the repository root with Python 3.12 or newer:

```powershell
python research/knowledgebase-tools/query.py --search "Thunder"
python research/knowledgebase-tools/query.py --equipment 20000412
python research/knowledgebase-tools/query.py --mechanic SYN-010
python research/knowledgebase-tools/query.py --sql "SELECT slug,formula FROM current_native_mechanics WHERE formula IS NOT NULL"
```

The query tool uses immutable read-only SQLite and checks CURRENT_BUILD.json automatically. Python's bundled SQLite supports FTS5 and JSON queries. The uncompressed database is directly searchable by any SQLite client.

## Exact equipment legality

Join `equipment` to `equipment_legality` and `equipment_affixes` using the numeric item and affix IDs. Main, substat and orange pools are separate. Eligibility requires the exact configured pool, enabled flag and positive weight. `EntryWeight` indexes the substat count; do not add a guessed rarity-wide count rule. Preserve the raw rarity value: the saved high-tier items audited here use numeric 4, not 6.

```sql
SELECT affix_id,effect,unit_raw,min_raw,max_raw,upgrade_per_level
FROM legal_substats WHERE equipment_id=20000412;
SELECT * FROM legal_orange_effects WHERE equipment_id=20000412;
SELECT equipment_id,main_pool,sub_pool,entry_weights FROM equipment;
```

For saved effective main rolls, the existing extraction/audit convention is `[min_raw + level*upgrade_per_level, max_raw + level*upgrade_per_level]`; substat bounds do not receive that main-roll increment. Check the level/rarity pair in EquipEnhanceConfig. A legal alternative is not proof that the user owns it or that its runtime trigger works on a given holder.

`千分比` is per-mille: raw 350 means ratio 0.35, or 35 percentage points. `百分比` is divided by 100 to form a ratio. `毫秒` is divided by 1000 for seconds. Defensive points then use the relevant native mitigation formula; 40 raw per-mille defense points do not mean 40% damage reduction. `skill_parameters` normalizes only scalar parameters with explicit units; unknown/multiple-value parameters retain raw text and null normalization. Never coerce unknowns to zero.

## Native-supported synergies and conditions

```sql
SELECT slug,rule,formula,conditions_json,limitations_json
FROM current_native_mechanics WHERE slug IN ('SYN-001','SYN-010','SYN-026');
SELECT * FROM mechanic_synergies WHERE synergy_id='COMBO-01';
SELECT m.slug,s.sha256,s.logical_name,e.source_pointer,e.details_json
FROM mechanics m JOIN mechanic_evidence me USING(mechanic_id)
JOIN evidence e ON e.evidence_id=me.evidence_id
JOIN source_files s USING(source_file_id) WHERE m.slug='SYN-010';
```

The five confidence values are 1 native-code verified, 2 configuration verified, 3 live-game verified, 4 supported but incomplete, and 5 unknown or contradictory. Classification applies only to the recorded claim. A native helper does not establish a whole-hit damage equation, universal carrier eligibility, proc recursion, or a DPS ranking. Historical tests do not prove present loadout performance. `orange_research` preserves the broad original unknown status; a newer narrow mechanics finding can prove one aspect without solving the entire effect.

## Historical evidence and source gaps

`mechanic_revisions` retains conflicting/older findings. `source_files` deduplicates SHA-256 identities, while `source_occurrences` preserves logical origins. Local `private/source-index.json` maps these hashes to content-addressed original bytes; exact source paths stay private. For any native reference, compare both assembly and metadata hashes, then its native-method byte check. An old binary hash mismatch invalidates its offsets and hook signatures; it does not prove every formula changed.

No existing research SQLite database was found in the inventoried project roots: discovered SQLite files were saves. The normalized database was built from existing JSON ledgers, native trace archives, configuration and reports. Full raw source retention avoids losing unstructured or conflicting evidence that is only indexed at document level.

The installed data has one blank character sentinel, two absent skill definitions referenced by disabled unit 2011, repeated wave IDs, and two distinct buff rows with ID 10320103. `config_reference_gaps` records the missing definitions. The buff table uses a compound row key and keeps the numeric buff ID. Do not guess which variant executes. No enabled unit has an unresolved skill reference in the normalized data.

## Refresh after a game update

1. Run `verify_installation.py --game <installation-directory> --manifest <version-manifest>`. It only hashes files. Any mismatch requires a new snapshot and compatibility review.
2. Run `snapshot.py --game <installation-directory> --steam-manifest <appmanifest-file> --archive-root <Versions-directory> --source workspace=<research-workspace> --source recordings=<private-archive> --source prior-work=<older-research> --save <live-save-file>`. Add other known research roots explicitly. It makes a stable byte copy of DB+WAL and opens only the copy in SQLite. If the save changes during copying, it fails rather than claiming a consistent snapshot.
3. Existing snapshot directories are never overwritten. For a fresh acquisition of the same build, use a new timestamped acquisition parent under the archive. Preserve the old manifest; compare all asset hashes, not only the build label.
4. Run `extract_current.py --snapshot <new-snapshot> --unitypy-vendor <installed-UnityPy-directory>`. UnityPy 1.25.4 was used here. Only JSON is parsed from the wiki; JavaScript is never evaluated. Preserve raw files locally. No dependency download or game execution is part of extraction.
5. Run `knowledgebase.py --snapshot <new-snapshot> --output <new-local-db-directory>`. Source names are logical aliases; preserve `workspace`, `recordings`, and `prior-work` when available. To make a publication dataset, run it again with `--public` and a new output directory. Review any new parser/schema error; do not discard unfamiliar rows to make validation pass.
6. Run `validate_knowledgebase.py <database> --snapshot <new-snapshot>` and add `--public` for publication. Re-run `audit_presets.py` using the new stable save copy. Raw account data and full preset output stay local.
7. Compare hashes, configuration, enabled pools, method signatures and existing formula evidence. Revalidate only evidence invalidated by a change. Do not start new reverse engineering for an unchanged verified rule.
8. Review the generated publication against PUBLICATION_POLICY.md, update CURRENT_BUILD.json to the verified database hash, and publish a research-only branch/PR. Keep every prior build. Do not merge or release automatically.

## Use for optimization

Resolve actual saved numeric IDs first. Reject illegal item/affix/orange combinations before considering synergies. Check holder versus shared-target/team scope, cooldown route, same-volley restoration limits, element conversion, control consumption and boss-specific mitigation. Rank only within the evidence scope; keep unresolved behavior and unavailable telemetry explicit. Compare alternatives under the user's actual objective and accepted-event measurements. This database does not supply a universal DPS simulator.
