# Phase 5.1 transport validation — 2026-11-10

The user-launched 60-second diagnostic delivered 74,016 events, reported zero dropped/undelivered events, and confirmed cleanup. Native wire reconstruction and numerical replay agree. However, **the original run fails strict raw/viewer byte consistency**: two `ownerBasis` descriptions contain replacement characters in the viewer journal. The lifecycle originally reported `completed`; the offline analyzer correctly reports `incomplete`.

All source captures, manifests and the original analysis remain untouched. Private captures are not included in this repository. No additional game attachment was performed to diagnose or fix this problem.

## Observed results (partial semantic coverage)

| Measurement | Observed value |
| --- | ---: |
| HP-loss damage | 107968459974 |
| DPS | 1797138053.4311533 |
| Kills | 1442 |
| Critical hits / hits with verified crit flags | 7207 / 7730 |
| Total damage hits / unknown crit flags | 14346 / 6616 |
| Accepted Kill Gold | 218234315992 |
| Accepted Basic Attack Gold | 179833954 |
| Accepted deferred Gold (source/owner unresolved) | 124700436904 |
| Total observed accepted Gold | 343114586850 |

Gold amounts remain decimal strings/BigInt internally. These totals describe observed accepted transactions, not complete economy coverage or independently reconciled HUD gains. No rounded HUD comparison is claimed. Crit flags cover only supported native routes; unsupported hits remain unknown. Legacy `quality.critKnownHits` is still zero while the research correlation results are in `telemetry.crit`; prediction readiness remains false.

The deferred transaction entered and returned normally, observed clamp accepted `124700436904`, and a post-commit marker total of `59667254417540` from a prior total of `59542553980636`. Its observed transform input was `24213677069`; do not count that input as another award or infer a general multiplier from one sample. Pending callbacks (1434) are not separate committed income. Cow handling was not observed (0 handled, 7217 fallback). Native duplicate evidence deliveries: 0; rejected stackable Gold awards: 0. Mining, Demon Tower, unobserved Cow commits, deferred generation times and actual recipient ownership require further validation. Production reward/expense hooks remain disabled; no automatic Rift cost is introduced.

## Root cause and fix

The HTTP receiver converted each incoming Buffer to a string separately. A three-byte UTF-8 arrow split across chunks became two replacement characters. Exactly records 53235 and 73217 differ, only in `ownerBasis`. Raw bytes: 45364667; original viewer bytes: 45364673. Numeric fields and the full replay snapshots agree.

The receiver now collects at most 1 MiB of bytes and decodes UTF-8 once with fatal validation. Malformed or truncated encodings are rejected before committing events or consuming delivery identity. Runtime finalization compares streaming SHA-256 and byte counts after both journals close, and marks mismatches incomplete while retaining evidence.

## Offline validation

- Node 22.21.0: 255 application tests passed, zero failures/skips.
- Diagnostics and archive suites: 60 passed, zero failures/skips.
- Windows x64 standalone package: WinForms construction, replay, diagnostics, research bundle, owned-process cleanup and unrelated-process preservation all passed. No game attached; production hooks disabled.
- All 74016 private capture events traversed the fixed local HTTP receiver in 149 batches, with 149 duplicate retries and deliberate multibyte splits. The derived journal is byte-identical to raw: SHA-256 `c6d13005d376f2d38ed84c2bf901e5696e649be1870e5238cb6945e3bd5ab488`.
- Original raw, viewer and native evidence files were preserved. The derived journal is an offline validation artifact, not a replacement original or a claim that the live run passed strict validation.
- Historical replay baselines were validated in the parent storage change; this patch does not change the engine or research adapter. Current archive retention tests passed.

Offline reproduction command (requires a new output directory; never attaches):

```powershell
& '<G:-package>\runtime\node.exe' scripts/validate-transport-replay.mjs '<original-raw.ndjson>' '<new-G:-validation-folder>'
```

The next bounded live test requires separate explicit approval, capture-stopped and observer-conflict checks, current process/module hash verification, storage preflight, a fresh UUID/output directory and the existing 60-second/event/backlog bounds. It should confirm the runtime's new `journalConsistency.byteIdentical: true` and unchanged cleanup/coverage gates. Do not reuse or overwrite this session.
