# Integration patch review

The upstream diagnostic add-file patch was reviewed rather than applied blindly. This branch retains it as evidence and implements a stricter, isolated diagnostic API.

- Require image AND metadata identities, not only the DLL hash.
- Require pinned extracted/loaded configuration provenance, explicit native branch decisions/parameter units, byte/ABI/readiness/loss declarations and per-invocation identity.
- Require raw float32 bits and fail closed on nonfinite/overflow/unvalidated subnormal cases.
- Keep positive-only minimum behavior; never add constant2×/1.2× corrections.
- Keep immediate native HP-write operands separate from whole-hit entry spans and nested/exclusive attribution.
- Retain the complete original pair and unpaired payloads, null prepared fields and unknown ownership/callers.
- Remove silent fixture-test skip; missing/changed pinned input archives fail validation.
- Keep optimizerEligible=false and independentDps=false for every diagnostic result.

The separate telemetry proposal is copied for review only. It remains unapplied and disabled. `review/REVIEW.md` records required changes and the four fake-only counterexamples; no real adapter/hook/launcher is supplied.
