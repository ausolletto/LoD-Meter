# Integration validation

These are executed local offline checks on Windows x64 / Node v22.21.0 / Frida 17.26.2. The application baseline is codex/dps-meter-0.6.1 at 83fcc200996a5b0c37968c25c02e1ec907b3cee4. Tests, replay and desktop build were rerun after adopting that branch. GitHub CI status is reported separately after publication.

| Check | Executed result |
|---|---|
| Authoritative release preservation | 82 application file blobs match 0.6.1 exactly. Four documented metadata overlaps only; release test runner unchanged |
| npm test, release scripts/run-tests.mjs | 79 passed, zero failed/skipped; includes 59 release tests plus 20 research helper/evidence tests |
| npm run test:diagnostics | 31 passed, zero failed/skipped |
| Explicit archived HR01 component/flame tests and original HR02 proposal/mock tests | 27 passed, zero failed, one optional raw-archive test skipped because its default in-repo raw fixture is intentionally unpublished |
| HR02 archive-retention.test.mjs with external pinned archive root | One passed; verifies all pairs, failures, unpaired payloads and optimizer exclusions |
| HR02 validate-archive.mjs with external root | 12,103 pairs, 9,958 matches, 2,145 failures, 1,865 unpaired; exact original payloads/source lines checked; source input hashes unchanged; optimizer eligibility zero |
| Historical benchmark, original closed capture | SHA 4e3d90c53cf7fa0654fc91db391c4c85353bc9a1dbdf063f497e3adb28a8ff25; 1,373,708 events accepted; total 1,213,510,194,349.0186; duration 795.4069999998901s; unknown 51,442,276,609.916016. All pinned totals/kills/per-unit values and 325.3s prefix assertions passed exactly |
| Portable Windows 0.6.1 package compilation/self-test | Passed with fresh isolated output, bundled Node and native Frida binding. Sample replay 211,815,796 damage; native window construction and source/element views passed; gameAttached=false. ZIP creation omitted locally with -NoArchive; existing CI packages ZIP |
| Core native identity | Both installed image/metadata hashes match; 549 functions, 59,887 instruction byte sequences / 265,340 bytes compared successfully |
| Skill-synergy native validation | 97 additional bounded methods, 10,159 instructions, 45,101 bytes and 174 decoded literal references; zero mismatches |
| Skill-synergy artifact validation | 11 checks; 2,826 pointers, 120 native ranges, 110 functions / 62,867 bytes; 43 findings, 71 units, 195 skills, 98 gear effects, 15 combinations |
| Gear conflict builder | Passed after providing external private preset input; 98 groups/101 linked rows, 92 differing pairs/36 groups, zero loaded-field mismatches; no new mechanic/optimizer rules |
| Telemetry coverage builder | Passed with external full matrix input: all 38 tests / 298 requirements / 47 signals / 13 findings; source inputs unchanged |
| HR02 static telemetry review | Four counterexample findings and 63 archived observation sites reproduced; five materialized patch files match snapshots; activationAuthorized=false |
| Research JSON and registry | All publication JSON documents parse; exact count is in integration-validation.json. 63 core claims and checkpoint claim fields agree; one evidence-detail variant retained. Registry has 113 source references and zero optimizer-eligible entries |

The optional original proposal's skipped archive test is not reported as passed. Its retention requirement was separately exercised by the stricter integration archive test and full source-line validation.

## Failures encountered and resolved

The initial unrestricted npm test run discovered legacy research utilities named *-test.mjs. One live probe attempted process lookup and failed with Process not found; no game attachment or capture succeeded. A preparation utility also lacked its deliberately unpublished private inventory input. Neither utility is in the revised explicit offline test command.

The first run reported 117 passes, 16 failures and one skip. Failures included intentionally unpublished HR02 archives, omitted bounded fixtures/pre-HR01 snapshot, a stale runtime catalog and a test assuming every native reference has instructionRange. Missing curated dependencies/catalog were restored, entry-only evidence is checked without inventing a range, and raw retention uses an explicit external read-only root.

A second scoped application run had 78 passes and one evidence-schema failure; the final run passes 79/79. Gear/coverage builders initially lacked private source snapshots; environment-selected external inputs resolve them without publishing private inventories. Original failure logs are retained alongside successful logs.

The initial authoritative-blob check found a one-byte mixed-line-ending loss while materializing a synthetic fixture. Exact serialized source bytes were restored; the final 82-blob preservation check passes. No fixture values or release tests were changed to make tests pass.

## Limits and gates

No fresh live instrumentation, observer/ABI/coexistence test, gameplay experiment or held-out independent DPS validation was completed. The accidental failed process lookup above is disclosed separately from the offline checks. Existing research results retain their original scope.

Telemetry remains disabled and unapplied. HR01 ending does not authorize activation. Missing immediate callers, branches, requested/actual recovery pieces, per-hit state and unpaired routes remain unresolved. Future activation needs adapter/coverage validation and separate user authorization.

Raw archives and generated full diagnostics are ignored. The historical capture and original HR02 sources were read only; exact hashes/payloads were verified. No active save, targeting setting or game file was modified.

Machine-readable results, complete TAP logs, build hashes and fixture provenance are in research/integration-validation/; source-specific validation remains beside each package. Local paths in exported build/log summaries are redacted for publication.
