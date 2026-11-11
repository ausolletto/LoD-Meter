# Current versus historical build

Steam build: **26540892**. Extraction: 2026-11-10T23:38:58.496736+00:00.

| File | SHA-256 |
|---|---|
| GameAssembly.dll | `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069` |
| Legend of Defenders_Data/il2cpp_data/Metadata/global-metadata.dat | `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d` |

The current assembly, metadata, main data archive and default configuration bundle match the latest researched versions. All 54 freshly extracted configuration tables match the existing packaged-table research with zero field changes. Existing current-build evidence remains valid only within its original scope.

Checked 639 indexed methods and 69534 archived instruction byte sequences directly against the preserved current disk image: 0 mismatches. No new native decoding, process attachment or game launch occurred.

Older Desktop binary hashes recorded in the existing archive audit differ (assembly `4c11b8e8b8f1d9536c57fbcd011fc1c564153eee00af27c99a1a143c1efe549f`, metadata `38fee6ff59ba38099578ca41ef85ff990692c0f1811acc9b10ab6dfe116d329e`). Those older files were not silently substituted for the current installation. Their old addresses/signatures cannot transfer. No matched complete old signature/formula set was available for a per-method chronological diff.

The bundled wiki/armory can disagree with packaged configuration even within this installation. These are source conflicts, not evidence of a new patch. Numeric JSON strings and numbers with equal values are classified separately as representation-only.

| Comparison kind | Recorded field differences |
|---|---:|
| binary-hash | 2 |
| bundled-reference-conflict | 404 |
| representation-only | 428 |

Selected substantive numeric configuration discrepancies:

| Table / row | Field | Wiki/armory | Current config |
|---|---|---|---|
| OtherSkillConfig / 120 | EffectParam | "500" | "1000" |
| OtherSkillConfig / 120 | EffectParam | 500 | "1000" |
| OtherSkillConfig / 120 | EffectParam2 | 200 | "500" |
| OtherSkillConfig / 120 | EffectParam2 | "200" | "500" |
| OtherSkillConfig / 168 | EffectParam | "100" | "10" |
| OtherSkillConfig / 168 | EffectParam | 100 | "10" |
| OtherSkillConfig / 226 | EffectParam | 200000 | "20000" |
| OtherSkillConfig / 226 | EffectParam | "200000" | "20000" |
| OtherSkillConfig / 91 | EffectParam | 1 | "10" |
| OtherSkillConfig / 91 | EffectParam | "1" | "10" |
| SkillConfig / 109 | CD | 30000 | 45000 |
| SkillConfig / 110 | CD | 30000 | 45000 |
| SkillConfig / 144 | CD | 15000 | 20000 |
| SkillConfig / 144 | InitCD | 5000 | 6000 |
| SkillConfig / 145 | CD | 15000 | 20000 |
| SkillConfig / 145 | InitCD | 5000 | 6000 |
| SkillConfig / 764 | CD | 30000 | 45000 |
| SkillConfig / 780 | CD | 15000 | 20000 |
| SkillConfig / 780 | InitCD | 5000 | 6000 |

Full differences, including text conflicts and exact numeric values, are retained locally. The public exports omit game prose. See `build_changes`, `comparison-summary.json`, and `exports/build_changes.json`.
