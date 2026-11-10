# HR02 conditional research diagnostics

This is an isolated Git working tree on branch `integration/hr02-conditional-diagnostics`. The parent project was not a Git repository. No shared production file, mechanics database, hook, active save, capture or checkpoint is modified by this integration.

The integration is a **research diagnostic addition**, not a production damage correction. No live adapter, game attachment, native call or capture launcher is provided or run. HR01 inactivity does not authorize future activation.

## Integrated scope

`src/terminal-stage-diagnostic.mjs` exposes:

- `getConfirmedRule`: only the seven selected **Confirmed** build-specific ledger entries; original trigger conditions, native RVAs/ranges, evidence references, conflicts and compatibility are preserved verbatim in `evidence/confirmed-rules.json`.
- `clampPositiveDamage`: positive-only minimum; zero/negative values are preserved.
- `predictResolverTail`: only the non-debug resolver tail **after ModifyIncomingDamage**: explicit native Death Gaze branch/parameter, positive minimum, explicit frozen branch/parameter. Flying/prefix, vulnerability internals and post-resolver stages are excluded. No second ApplyIncomingDamagePipeline pass is added.
- `auditHpWrite`: immediate native HP-write operands with float32 subtraction, not whole-hit/exclusive damage prediction.
- `classifyArchivedPair` and `classifyUnpairedEvent`: retain all original data and legacy diagnostics, keep prepared/debug context distinct, and never infer an owner or immediate native caller.

Every result remains `optimizerEligible=false`, `independentDps=false` and `productionCorrection=false`. A scoped computed diagnostic is not independent DPS validation. Near-double causes, Fire Mark attribution, actual per-hit eligibility, immediate callers and unpaired routes remain unresolved.

### Strengthened review gates

Both image and metadata hashes, pinned extracted/loaded config hashes, Windows x64 architecture, byte/ABI/readiness declarations, zero reported losses/stack errors, observer provenance, target lifetime and invocation identities are required for numerical diagnostics. Native float values require explicit uint32 bits. The module checks the supplied evidence contract; it does **not** establish that a caller's declarations are true.

Missing eligibility or configuration cannot become identity or a guessed fallback. Raw config units cannot be silently treated as resolved percent points. Fitted correction/cohort/ownership inputs are rejected. Float overflow and unvalidated subnormal/underflow modes fail closed. No fixed2×/1.2× correction is applied. Synthetic100/20 percent-point unit cases test conditional arithmetic only, not captured values or eligibility.

The telemetry proposal serializes float bits as hex strings; this diagnostic API uses uint32 numbers. No automatic converter or connection is installed. Special values and serialized negative zero need a separately reviewed conversion contract.

## Archive retention and provenance

`evidence/source-manifest.json` pins21 existing upstream inputs. The source archives remain read-only in the parent project; they are required for archive validation and tests fail rather than silently skip when absent or changed. Original local references and source-line provenance are retained in copied ledger/native/config artifacts.

Offline validation preserves **12,103 pairs:9,958 matches +2,145 failures**, and **1,865 unpaired events**. Every paired payload and one-based raw source line was checked against the pinned original trace. All original rows remain intact in `generated/paired-diagnostics.ndjson` and `generated/unpaired-diagnostics.ndjson`; these large local artifacts are Git-ignored. Compact provenance/results are committed in `validation/`.

## Proposal review

`evidence/upstream-proposal.patch` is the diagnostic proposal reviewed and adapted here. Changes from it include both-build/config guards, raw-bit and explicit identity requirements, no silent archive test skip, immutable full original payload retention, preservation of unpaired routes, and always-false optimizer eligibility.

The separate telemetry patch remains **unapplied and disabled**. It is copied only under `review/snapshot/` for review. See `review/REVIEW.md` and `review/findings.json`: three offline core defects and one data-contract compatibility gap require attention before future activation. Four new fake-only counterexamples reproduce these issues; they do not establish safety. The15 upstream mock tests also pass. All63 sites match archived bytes, not live instrumentation.

No real adapter or launcher is supplied. A future adapter must independently establish memory-only XMM/context/lifetime readers, instrumentation coexistence and native state preservation, unwind handling, trustworthy config provenance and reliable final sink status. Separate live authorization is required after HR01 is inactive.

## Reproduce in this working tree

```powershell
npm test
npm run test:review
npm run review:static
npm run validate:archive
```

These commands run offline diagnostics, static source/site checks and JavaScript mock tests only. `snapshot-inputs.mjs` is a one-time copy operation that refuses to overwrite evidence snapshots; do not rerun it to read results.
