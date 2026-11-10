# Phase 5.1 preparation validation

Prepared on Windows x64, 2026-11-10, from PR #10 commit `b275364db4b1850ca6707cb3e6e87a458002826f`. No game attachment or gameplay test was performed. Production observation sources, capture safeguards, dependencies and WinForms source are byte-identical to the parent; see `preservation.json`.

## Local results

| Check | Result |
|---|---|
| Node 22.21.0 application suite | 235 passed, 0 failed/skipped (29 new research tests) |
| Standard offline diagnostics | 31 passed, 0 failed/skipped |
| Additional inert research diagnostics | 23 passed, 0 failed/skipped |
| Private archive retention | 1 passed, 0 failed/skipped |
| Proposed telemetry/private archive validation | 5 passed, 0 failed/skipped |
| Total local tests | 295 passed |
| Windows x64 packaging | Native window, bundled Node/Frida loading, replay, Farming, Rift, Diagnostics and owned-process cleanup passed; no attachment |
| Packaged research host self-test | Bundle syntax compiled, production disabled, 10 additional hooks prepared |
| Packaged disk-only preparation | Both installed game hashes matched; 1,497 native ranges prepared; no capture output directory created |

The 29 new tests include fake-native nested hit scopes, ambiguous/unsupported crit routes, ABI and byte mismatches, deferred commit markers, pending and Cow staging, rejected awards, duplicate transactions, exact Int64 values, source/ownership gates, wire durability and truncation, native-wire reconstruction, replay equivalence, fatal agent errors, startup/cleanup failures, backlog and identity guards. Native callbacks are synthetic; passing them does not validate the live ABI.

## Preserved recording regressions

The two historical recordings contain **2,600,347 events**. Current streaming and file replay match the installed 0.6.1 baseline across the 17 fields listed in `historical-replay.json`, including attribution, proc reports, DPS, kills and quality. The approved **51,221-event** recording was located in the user's preserved `lodmeter v2` installation. Its SHA-256 matches the previous reference; raw/journal bytes and replay match. Damage remains **169077013092.80078**, DPS **2753428216.996932**, kills **2203**, dropped/undelivered **0**, cleanup confirmed. Its zero known-crit denominator remains unavailable coverage.

Only aggregate results and hashes are committed. No private capture, journal, native wire, token, save or game binary is included. All originals remain untouched.

## Test package and live limitations

`artifact.json` identifies the local Windows research ZIP and SHA-256. `windows-validation.json` and `windows-research-validation.json` record its smoke checks. `prepared-plan.json` identifies the proposed session and exact bundle hash; its absolute output path is local to the build machine. Extracted packages should use the relative output path documented in [the procedure](../../docs/PHASE51_RESEARCH_TEST.md).

The next test is one separately approved 60-second attachment. Live signature resolution, runtime overhead, normal-hit crit flag correlation, accepted terminal Gold callbacks and listener restoration still require that test. Hero Gold recipients, Cow stage-to-settlement joins, other crit routes and complete income coverage remain unproven. Complete Gold/minute/hour stays unavailable. No Diamond deduction is synthesized. CI cannot validate the user's installed game, private recordings or real gameplay.

Node 22/24, diagnostics and Windows packaging workflows run on the stacked PR; final run links and outcomes are recorded in its description. No merge or production release is authorized by this preparation.
