# HR02 telemetry review proposal

**Inert, partial, unapplied. No live adapter or launcher is supplied.** Importing the core or creating the observer installs nothing. The only executed adapter in this package is a JavaScript mock in offline tests. This proposal does not authorize a future capture, and must not be activated while HR01 is active.

The proposed core correlates original Commit/Process/stage calls and 63 archived instruction sites. It preserves native float bits, null PreparedHit fields, immediate return RVAs separately from enclosing spans, failures, zero/negative requests, and Process calls without Commit. It reports observed positive HP decreases with nested same-lifetime child accounting, and invalidates attribution on read failures, lifetime changes, stack errors or cross-thread same-target overlap. `valid` concerns local accounting only. Every row remains `coverage=partial`, `independentDps=false`, `optimizerEligible=false`.

## Evidence and compatibility

`hr02-telemetry-plan.json` includes exact function names, RVAs, instruction bytes, source file/line/ordinal/hash for every site. Its build hashes pin GameAssembly and metadata. The archived instructions confirm the observation locations; they do **not** verify any future observer implementation or that every recipe is safe at runtime. Windows x64 scalar XMM and struct-return handling must be tested independently. Generic integer `args`/`retval` access is not float-safe proof.

Most points are before the named instruction: for example, equipment call/result **0x583cf9 / 0x583cfe**, returned HitEffects at **0x583e06** before its RAX load, first-field multiply **0x583e1f**, flying percentage return **0x5884c9**, Death Gaze percentage return **0x97adf0**, and HP subtraction **0x5843aa**. **0x5843b6** is after the HP store but before zero clamp; **0x5843c3** reads HP after that clamp. Each plan entry cites the archived instruction source directly.

The adapter contract requires original-register reads, memory-only metadata/context/lifetime readers, before-instruction point semantics, and original return XMM0. No getter, gameplay helper, or synthetic call at input 1 is permitted. A complete observer bundle hash, exact config hashes and reviewed validation evidence must accompany its attestations. The core checks these declarations; it cannot establish their truth.

## Conflicts and incomplete coverage

- **Adjacent sites:** several observations are less than an ordinary detour apart. Do not translate the site list into naive `Interceptor.attach` calls. A future adapter must prove compatible instrumentation, original state preservation and restoration for the entire set. Byte guard length is not a hook-footprint declaration.
- **Existing instrumentation:** HR01, old research helpers, other hooks and already-patched bytes are conflicts. Do not co-load the old research observer, which evaluates gameplay helpers. This proposal contains no mechanism to stop another observer, remove its hooks or bypass a byte mismatch.
- **Fire/near-double hypotheses:** returned effects and intermediate amounts can discriminate missing stages, but cannot establish Fire Mark ownership, target eligibility or selected config. No fitted 1.2x/2x mechanics or magnitude-based ownership is included.
- **Missing fields:** exact force-crit branches, buff/talent state, mark transitions, config resolution, scope merge/restore, source lifetimes, complete Process stack argument decoding and interface/wrapper route identity still need validated readers/bodies. Process stack bytes are raw, not fully decoded arguments. Missing context is explicit, never false.
- **Lifecycle and losses:** startup-in-flight calls, exceptions, unobserved HP writes/heals and events outside Process spans remain coverage limitations. Transport/stack/read errors prevent treating a session as complete. A reliable final sink manifest must independently report drops and unfinished spans; a status event can itself be dropped.

## Review and later validation

1. Review source and native read recipes against each pinned instruction and signature. Check field offsets against the exact metadata; preserve numerical IDs and raw config units.
2. Run the mock tests with `node --test tests/hr02-telemetry.test.mjs` from the proposed overlay root. These verify observer bookkeeping and gates, not native ABI or gameplay mechanics.
3. Separately implement and review a memory-only adapter, without activating this proposal. Validate XMM/struct/stack reads, point timing, site coexistence, register/flag preservation, lifecycle/unwind handling and sink loss accounting against a synthetic native harness. This work is not supplied or claimed complete here.
4. Only in a separately authorized later session after HR01 has ended: use explicit reviewed activation, match build/config/site bytes and obtain a capture-ready barrier. Retain every route/group, failure, match, unpaired hit and capped case. Never call gameplay helpers to estimate factors.
5. Compare observed stage transitions at float32 precision. For near-double cases require target type, transfer and actual flying percentage plus Death Gaze state. For recorded normal/Fire require actual HitEffects, element/context provenance, native eligibility and selected config. Preserve remaining unknowns. Freeze a candidate model before held-out validation; native-input agreement and independent DPS validation remain separate.

The full signal checklist remains `research/hr02-investigation/telemetry-contract.json`; the investigation handoff and evidence ledger contain the classified findings and pinned trace events. The telemetry proposal adds no correction to the calculator, mechanics database or optimizer.
