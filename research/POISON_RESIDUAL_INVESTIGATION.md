# Poison residual ownership investigation

2026-11-10. Result: no further hero attribution is justified by the observed residual records. Live collector ownership logic and the desktop package are unchanged in this pass.

## Direct observations

The bounded read-only residual probe recorded 15 previously unknown poison ticks:

- Actual HP loss: 118,615,744.
- Validated existing game credits: 110,877,507.6875.
- Uncovered HP loss: 7,738,236.3125.
- All 15 contained a contribution record with sourceHero=null, sourceSummon=null and no resolved hero ID.
- No invalid credit sets, source-reading errors or loss events.

The native contribution list is read after TakeDamageAndGetActual returns and before its credit loop, with matching instruction bytes checked. The list holds BuffReceiver.BuffRuntime plus a contribution float. Metadata confirms sourceHero at offset 48, sourceIsSummon at 76, and sourceSummon at 80. No missing contribution is redistributed across the credited heroes. Correlation of a source-less contribution with a residual is evidence of absent ownership, not an exact numeric decomposition of all damage modifiers.

A separate 20-second creation probe recorded 30 poison applications whose AddBuffInternal sourceHero was null. Every sampled call came through TalentSkillPoisonMistDefense146.TryProcOnEnemyTick, with CurrentAttacker also null. Native metadata and code confirm:

- TryProcOnEnemyTick(SimpleEnemy enemy), RVA 0x940350.
- Before calling BuffReceiver.AddBuff at 0x94068a, r8d is explicitly zeroed (sourceHero=null), and xmm3 is zeroed (sourceAtk=0).
- The target overload is AddBuff(String buffId, HeroUnit sourceHero, Single sourceAtk), RVA 0x8c7290.
- Runtime tracing confirmed buffId 100007 at this call.

This is a global talent applying a source-less poison stack from an enemy-update path. There is no explicit unit owner to recover at creation in those samples. Assigning the contribution to a poison hero, the most recent attacker, the last stack applier, a captain, or proportionally to other credited heroes would invent ownership.

## Limits

The residual and creation samples are separate windows; no cross-window pointer identity is asserted. The evidence supports Poison Mist Defense as an observed creator of source-less poison, not a claim that all future residuals have this cause. The investigation did not prove the exact scaled HP-loss amount of each null-source contribution. Existing floating-point excess rejection and other conservative credit checks remain intact. A mechanic label is distinct from hero ownership; no system/talent amount was silently assigned to a unit or excluded from total damage.

## Artifacts and reproduction

- poison-residual-summary.json records the source files, build hashes and totals.
- poison-residual-1794273361938.ndjson preserves the paired tick/credit/contribution evidence.
- poison-origin-1794273448854.ndjson preserves null-source creation backtraces.
- poison-runtime-catalog.json records the missing stack/share metadata.
- poison-origin-callees.json and poison-origin-disassembly.json resolve the talent creator and verify the null source argument.
- probe-poison-residual.mjs and probe-poison-origin.mjs are bounded observational tools; their host validates the binary and metadata hashes before attaching. Native byte guards protect the residual observation site.
- analyze-poison-residual.mjs reproduces the summary using existing conservative credit reconciliation.
- samples/poison-residual-ownerless.ndjson preserves the 15 real residual cases. Its regression test checks that known credits retain their amounts, HP loss stays identical, and the 7,738,236.3125 residual remains unknown.

Existing extraction was reused; no full extraction was repeated. No game state, saves or historical recordings were modified. Temporary probes detached after capture. Final validation: 61 tests pass and the complete historical capture benchmark retains its exact original totals and SHA256.

The full test run also exposed two missing instructionRange fields in an existing Castle research evidence record. These metadata references were filled from the already extracted native methods after backing up mechanics-database.json. No formulas or ownership rules were changed by that repair.
