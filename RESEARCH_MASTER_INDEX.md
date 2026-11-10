# Research master index

Start with INTEGRATION_REPORT.md and VALIDATION_REPORT.md. Historical checkpoint statements describe their own saved scope; a newer scoped result does not silently establish all related mechanics.

| Package | Purpose and compatibility |
|---|---|
| mechanics-database.json; mechanics.mjs | 63 existing findings; calculation requires Confirmed status, calculatorSafe, a known helper and matching image/metadata hashes. These narrow helpers do not establish whole-hit DPS. |
| MECHANICS_EVIDENCE.json; RESEARCH_CHECKPOINT.md; HIGH_REASONING_TASKS.md; RESEARCH_PROGRESS.json | Preserved checkpoint, evidence and research queue. Original statuses and numeric IDs remain intact. |
| research/mechanics-registry.json | Machine-readable index with canonical status labels and exact hashed JSON pointers. All optimizerEligible=false; the complete source finding remains authoritative for scope/triggers/conflicts. |
| research/skills-synergies/ | 43 scoped findings (33 Confirmed, six Inferred, three Unverified, one Contradicted), 71 units, 195 skill groups, 98 gear effects and 15 combinations without DPS rankings. |
| research/hr01-session-20261110/; research/hr01-*.json | Existing contributor/component/summon evidence and offline result checks. No current observer, save or active capture is changed. |
| research/hr02-evidence/; research/hr02-investigation/ | Grouped damage mismatches, 19-claim ledger, native paths and telemetry contracts. Raw paired/unpaired archives remain external and pinned by hashes. |
| research/hr02-integration/ | Seven Confirmed conditional diagnostics, conservative guards and review counterexamples. Every output is ineligible for optimization and independent-DPS claims. |
| research/gear-description-conflicts/ | 98 effect groups, 92 differing text pairs across 36 groups. Description discrepancies are not native proof. Exact IDs, raw parameters, pointers and hashes are preserved. |
| research/telemetry-coverage/ | 38 prepared protocols, 298 requirement rows, 47 signal atoms and 13 coverage findings. Coverage audit does not establish live readiness. |
| research/test-matrix-definitions.json | Public protocol subset; private candidate item assignments deliberately omitted. |
| research/config-tables.json; research/config/; research/native-functions.json; research/native-catalog.json | Configuration text, 549 bounded native functions and identity manifests. No game binary is committed. |
| research/verified-helpers/ | Historical helper source snapshot; executable root helpers are separately validated. |
| research/integration-archive/ | Conflicting/older checkpoint variants keyed by original branch. These are historical evidence, not automatically current rules. |
| research/integration-validation/ | Branch/file provenance, local snapshot hashes and executed validation reports. |

All native claims are build-specific. GameAssembly.dll SHA-256 is 0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069; metadata SHA-256 is 730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d. Configuration and observer hashes have separate gates.

## Reproduction

Run npm test and npm run test:diagnostics from the repository root. These run explicit offline paths. Never use unrestricted node --test discovery: legacy research filenames include live utilities.

With the matching local installed binaries, run node research/integration-validation/verify-integration.mjs, node research/skills-synergies/validate-native.mjs and node research/skills-synergies/validate-findings.mjs. These read disk bytes and write reports only inside this checkout.

To reproduce the full historical replay, run npm run benchmark -- <external closed capture path>. The required SHA and totals are in benchmarks/original-capture.json. The raw capture is intentionally not in GitHub.

For HR02 archived retention, set LOD_HR02_ARCHIVE_ROOT to the original project containing the pinned closed archives, then run node research/hr02-integration/scripts/validate-archive.mjs and its archive-retention.test.mjs. Checks reject altered source hashes. Generated full diagnostics must remain ignored.

The gear conflict builder requires external armory/wiki archives and LOD_PRESET_CATALOG pointing to the existing private preset snapshot. The telemetry coverage builder accepts LOD_TEST_MATRICES pointing to the original full protocol snapshot. These scripts do not open active saves. Source omissions and hashes are deliberate; do not recreate missing inputs from descriptions.

Windows package validation uses Desktop/build-desktop.ps1 with a fresh OutputDirectory. It requires Windows x64, .NET Framework compiler, Node >=22 and installed Frida native dependencies. Its self-test replays a small fixture; it does not attach to the game.
