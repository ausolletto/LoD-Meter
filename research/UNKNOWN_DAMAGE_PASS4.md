# Remaining unknown damage: authoritative poison denominator

Scope: this session's meter attribution and mechanic classification. Findings and schemas: unknown-pass4-findings.json; existing mechanicAllocations and ownerId semantics are unchanged. No changes to other sessions' research findings, active saves or existing recordings. No Git commit was made because no assigned branch/worktree was supplied.

## Investigation

The prior clean 45-second capture's entire 35,629,223.578125 unknown damage was partially credited poison. The first new diagnostic could not install optional poison hooks because another collector occupied a guarded native site; its results were excluded. The user stopped desktop capture, after which the same guards passed. No guard was bypassed and no existing recording was altered.

A clean 30-second diagnostic recorded 38 relevant ticks with no loss events. Among ticks with residual damage, eight were rejected by grouped-raw-total equality (5,959,063.953125 residual damage), twelve failed other numeric checks (10,600,669.03125), and eight already classified ticks retained 1.828125 in rounding residuals. These diagnostic numbers are from that window, not the subsequent validation window.

## Confirmed native evidence

ElementDebuffDamageRuntime.ApplyStackSourceBonusesCore accumulates aggregate contributions at RVA 0xa10c37 and grouped contributions at 0xa10d25. The addition order differs. Exact equality of a freshly regrouped binary32 sum with the captured denominator is therefore not a native invariant. One sampled tick had native raw total 6,283,732.5 versus grouped sum 6,283,732.1875 (rounded binary32 6,283,732), even though all captured hero credits matched the native formula exactly.

The correction uses the denominator actually captured from the game, as the native credit loop does at 0xa10483/0xa10488. It does not renormalize shares. All other requirements remain: complete weak-identity talent-146 provenance, positive finite contributions, matching native call sites and HP return, exact reproduction of every game-reported hero share, and combined assigned damage no greater than measured HP loss. The diagnostic evidence now preserves rawGroupedTotal alongside rawTotal.

An example still rejected: known credits 3,262,971.5 plus computed mechanic share 645,176.625 exceed actual HP loss 3,908,148 by 0.125. The correction does not clip, redistribute or invent an amount to make that tick fit; the unassigned remainder stays unknown.

## Same-event live validation

45-second clean capture: unknown-pass4-validation-1794275482630.ndjson. Summary: unknown-pass4-validation.json.

- 80,182 damage events, before and after.
- Total damage: 113,721,835,332.59375, unchanged.
- Hero damage: 113,679,198,376.47656, unchanged.
- Unknown before: 32,076,746.890625; after: 22,750,802.359375.
- Additional Poison Mist Defense classification: 9,325,944.53125 across 14 hits.
- No hero ownership assigned or changed. No loss events.

The baseline uses the previous classification on these identical hits. This is a classification improvement, not increased damage. The recovered amount remains in the non-hero Poison Mist Defense mechanic bucket. Remaining unproven or numerically excessive shares remain unknown.

## Tests and delivery

The 38 diagnostic records and 14 additional live hits are retained in dedicated sample fixtures. Twenty-eight focused attribution/poison/mechanic tests pass. Historical replay preserves the original capture's SHA256 and exact totals. Packaged desktop self-test passes.

The broader automatic test run had 98 passes and two unrelated failures: a parallel session's native observer file was auto-discovered as a test, and the pre-existing mechanics evidence test still lacks instruction ranges in another research output. Those outputs were left untouched. Explicit focused test invocation avoids running unrelated research observers.

The installed 0.6.0 release's attribution-hooks.js is updated with its prior file backed up. Capture was not restarted automatically after the user stopped it; starting capture again loads the corrected helper. No desktop UI, aggregation schema or game mechanics were changed in this pass.
