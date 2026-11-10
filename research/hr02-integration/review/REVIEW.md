# HR02 telemetry proposal review

**Disposition: changes requested before future activation. The patch remains unapplied, inert and disabled.** No game attachment, real hooks or captures were used. HR01 ending does not authorize activation.

## Review findings

### [P1] Throwing detach loses cleanup/retry handles
**Confirmed** within Static control flow and JavaScript-only counterexample; no live instrumentation claim.
Trigger: An owned listener detach() throws during dispose, or during rollback after partial installation.
Observed: dispose attempts only the first throwing fake detach and removes all listener tokens. Retrying disposal cannot reach the remaining tokens. Rollback likewise discards failed tokens.
Impact: A future adapter failure can leave observation registrations without retained teardown handles. No real hooks exist in this review.
Recommendation: Attempt all owned detach operations, retain failed handles, and report failed/incomplete cleanup instead of stopped. Validate retry/teardown with throwing fake tokens.
Source: review/snapshot/research/hr02-telemetry-core.mjs:192; state='stopped';for(const l of listeners.splice(0).reverse())l.detach();checkpoint(); | review/snapshot/research/hr02-telemetry-core.mjs:184; for(const l of listeners.splice(0).reverse()){try{l.detach();}catch{stackErrors++;}}

### [P2] Rejected capture-ready barrier still leaves ready=true
**Confirmed** within Mock sink failure and saved source behavior only.
Trigger: The sink returns false for capture-ready and later accepts rows.
Observed: install returns with state ready, transportDrops=1 and subsequent accepted enter rows have captureReady=true despite no accepted barrier.
Impact: The documented separate reliable sink manifest remains essential. Consumers must reject missing/lost readiness barriers; ready=true alone is not the gate.
Recommendation: Specify and test readiness acknowledgment or a fail-closed/reliable barrier protocol before live activation. Keep drop counters and reliable final status requirements.
Source: review/snapshot/research/hr02-telemetry-core.mjs:180; state='ready';publish({phase:'capture-ready' | review/snapshot/research/hr02-telemetry-core.mjs:26; if(adapter.emit(row)!==true)transportDrops++;

### [P2] Stage exit can report incomplete=false after an entry read error
**Confirmed** within Entry-only mock read failure, not native ABI behavior.
Trigger: snapshot catches an entry field/context error; that read succeeds at exit.
Observed: Enclosing hit is tainted, but the stage frame itself is not tainted by snapshot failure; its exit may report incomplete=false.
Impact: A per-stage consumer could mistake the exit for complete without joining entry/error rows. All coverage remains partial.
Recommendation: Propagate missing/error state to the owning stage as well as enclosing hits, or remove any ambiguity from incomplete semantics and validation gates.
Source: review/snapshot/research/hr02-telemetry-core.mjs:74; function failure(inv,site,error) | review/snapshot/research/hr02-telemetry-core.mjs:82; missing.push('debugContext');failure(inv,site,e); | review/snapshot/research/hr02-telemetry-core.mjs:140; loss,incomplete:frame.tainted

### [P2] Proposed telemetry and diagnostic float encodings need an explicit reviewed conversion
**Confirmed** within Data-contract compatibility only.
Trigger: Passing proposal event floats directly to the isolated diagnostic module.
Observed: Telemetry emits hexadecimal string bits, null nonfinite values and a signed-zero special marker; diagnostics accept finite value plus uint32 numeric bits. Direct consumption fails closed.
Impact: No connection is installed. Conversion must preserve original bits and special values rather than silently coercing serialized negative zero or nonfinite values.
Recommendation: Define/test a separate conversion contract before any future wiring; leave unsupported representations incomplete and optimizerEligible=false.
Source: review/snapshot/research/hr02-telemetry-core.mjs:10; return {bits:'0x'+bits.toString(16).padStart(8,'0') | src/terminal-stage-diagnostic.mjs; !Number.isInteger(input.bits)

## Offline checks and limits

- All15 upstream mock tests still pass in the copied proposal. Four additional JavaScript-fake counterexamples pass by reproducing the review issues. These are not safety or live-ABI tests.
- All63 proposed RVAs match existing archived instruction bytes/source hashes. This does not prove read-recipe semantics, non-overlapping instrumentation or live observer safety.
- The add-file patch matches the materialized snapshots under review. It has not been applied to shared files.
- No real adapter or launcher is supplied. Adjacent observation sites must not be translated into naive Interceptor.attach calls.
- All unresolved findings remain optimizerEligible=false. No2×/1.2× correction, Fire Mark attribution, per-hit eligibility, caller or route resolution is adopted.

## Required before activation

- Address review findings.
- Independently validate a memory-only adapter and reliable sink with synthetic native tests, without game activation.
- Prove whole-set site coexistence and original-register/flags/ABI/lifecycle/unwind semantics.
- Verify exact image/metadata/config/observer hashes and byte sites.
- Obtain separate live authorization after HR01 is inactive; inactivity is not authorization.
- Retain all matches/failures/unpaired/zero outcomes; no fitted multipliers or ownership inference.

Exact classified findings, hashes, source lines and63 site references: findings.json. Counterexamples: counterexamples.test.mjs. Existing15 tests: snapshot/tests/hr02-telemetry.test.mjs. Nothing in this review activates or authorizes instrumentation.
