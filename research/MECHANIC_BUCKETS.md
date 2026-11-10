# Verified non-hero mechanic damage

Status: Confirmed on the pinned Windows x64 build. Scope: this session's capture/reporting changes for Poison Mist Defense and Lightning Barrier. Structured findings: mechanic-buckets-findings.json. Native IDs, addresses and compatibility requirements are preserved there.

The desktop Mechanics tab shows Poison Mist Defense (talent 146 / poison buff 100007) and Lightning Barrier (talent 130) separately from hero damage and unknown damage. Neither mechanic has a hero owner. Total damage includes all three categories. A missing row measurement displays an em dash, not a measured zero.

## Verification requirements

Reflection is classified only from measured HP loss in the synchronous verified reflection scope. Poison classification requires newly created BuffRuntime objects observed inside the talent-146 call, a weak-reference identity round trip, and proof covering every currently active ownerless poison layer. Pre-existing or ambiguous stacks do not qualify. Weak handles are pruned on runtime removal, enemy disable and capture stop, with a hard limit of 2048. An untrusted null-source application invalidates the receiver's provenance.

The poison amount uses the native binary32 share formula. On the same tick, the formula must reproduce every game-reported hero share exactly. Raw contribution totals and the native actual-HP return must agree exactly with the observed hit. The mechanic amount cannot exceed the unallocated HP loss. No rounding repair, proportional fill of unknown residuals, hero assignment, additional damage event or kill credit is introduced. The payload retains formula inputs and evidence. Only previously unknown poison events are enriched in this increment; existing non-null hero attribution remains unchanged.

Two early provenance probes had binding errors and are excluded from successful validation. Inspection of this binary's GC-handle exports proved pointer-width handles; the corrected binding uses pointers and an 8-bit flag. The final production-source run had no errors/loss events. Compatibility requires the exact binary/metadata hashes, signatures and observation instruction bytes. No game save or game file was edited.

## Clean live comparison

45-second validation (46.4 seconds between first/last captured timestamps), 67,618 actual damage events:

- Total before/after: 85,415,216,849.16602.
- Hero damage before/after: 85,359,236,484.04102.
- Unknown before: 55,980,365.125; after: 35,629,223.578125.
- Poison Mist Defense: 20,210,341.546875 over 21 contributing hits.
- Lightning Barrier: 140,800 over one hit.
- Loss events: zero.

The comparison replays the same events with mechanic classification removed versus retained. It is not a comparison of separate battles and does not imply any increase in damage. Raw evidence: mechanic-validation-1794274567300.ndjson; summary: mechanic-buckets-validation.json. The 22 classified real events are preserved in samples/mechanic-buckets-verified.ndjson and covered by regression tests.

## Delivery and checks

Portable desktop release: dist/LoD-Meter-0.6.0-win-x64-release. The existing desktop shortcut points to this release and retains its previous Data directory. The old application and all recordings are preserved. Close and reopen the meter before starting a new capture to load both the collector and reporting changes. The new tab was rendered from the real validation recording and visually checked; preview: dist/mechanic-buckets-final-preview/mechanics-preview.png.

Historical full-capture benchmark passes with the exact original hash and totals. Targeted attribution, poison and mechanic tests pass; desktop package self-test passes. The full suite retains a pre-existing research-metadata failure (native evidence entries missing instructionRange); it was present before this change and was left untouched under the parallel-session isolation rule. See mechanic-buckets-final-tests.txt and the structured findings for those external records. No Git commit was made because no assigned branch/worktree was supplied. No other session's research findings were modified.
