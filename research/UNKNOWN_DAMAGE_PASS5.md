# Remaining unknown damage: exact reconciliation limit

2026-11-10. Scope: this session's unknown-damage investigation. Structured evidence: unknown-pass5-findings.json. Outcome: no additional exact attribution is justified under the current accounting contract. Application ownership and classification logic are unchanged.

## Historical amount under investigation

The prior clean capture's 22,750,802.359375 unknown damage consisted of 22,750,789.15625 across 29 unclassified partially credited poison hits and 13.203125 in rounding remainders on 28 already classified hits. There were no remaining unknown non-poison source paths in that capture.

## Clean diagnostic

The preflight found an active collector at the guarded native observation site. The user stopped desktop capture; the existing byte guards then passed without bypass. A 45-second read-only diagnostic reused the installed classification rules and added only research records. It captured 94,075 damage events and 103 relevant poison diagnostic records, with zero loss events. Raw file: unknown-pass5-1794276010032.ndjson.

In this separate window, the remaining unknown damage was:

- 20,396,694.6484375 across 38 otherwise verified-source ticks rejected because preserved native hero credits plus the computed mechanic component exceeded measured HP loss.
- 1,542,623.4921875 across five ticks with incomplete ownerless source provenance.
- 550,745.4609375 across three ticks failing both provenance and amount checks.
- 23.1055908203125 across 48 already classified ticks with a rounding remainder.

These values total 22,490,086.70715332 and are not a before/after improvement on the historical 22.75M. The discrepancy is a different combat window.

## Why a tiny numerical excess leaves a large amount unknown

Across the 41 ticks with an excess, computed components exceeded HP loss by only 0.0078125 to 2.875 per tick, totaling 13.462890625. But accepting a whole component would violate the measured total, so the component is rejected rather than reduced by an invented allocation. This explains the large residual without requiring a missing attacker.

Native evidence remains the same: aggregate and grouped additions in ApplyStackSourceBonusesCore at 0xa10c37/0xa10d25; shared-credit division/multiplication at 0xa10483/0xa10488. Each component is a binary32 result, while measured aggregate HP loss is the accounting authority. The events do not identify which source should absorb the rounding difference. Preserving exact hero credits, exact modeled mechanic credit and exact HP total simultaneously is impossible on an oversubscribed tick.

Assigning the remainder to Poison Mist Defense, scaling credits, subtracting the difference from a hero, or rounding down a component would introduce a reconciliation policy rather than capture additional native ownership evidence. Those changes were not made. Missing provenance likewise cannot be repaired by assuming all source-less poison belongs to talent 146.

## Preserved checks and artifacts

Representative real rejected ticks are retained in samples/poison-reconciliation-limit.ndjson. A regression test verifies that otherwise confirmed Poison Mist Defense provenance cannot override the HP-loss ceiling, native hero credits stay unchanged, and the unassigned amount remains unknown. All 29 focused attribution/poison/mechanic tests pass.

The collector source matches the installed desktop package; neither was changed. No game saves, live DPS capture files, older research outputs or other sessions' findings were modified. No new extraction was performed; existing metadata and disassembly were reused. Native probes detached after the diagnostic. No Git commit was made because no assigned branch/worktree was supplied. Desktop capture remains stopped at the user's request and can now be started again.
