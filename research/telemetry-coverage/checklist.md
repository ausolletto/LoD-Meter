# Per-test telemetry checklist

Prepared 2026-11-10T03:18:09.191Z. These are coverage assessments, not live test results. Native RVAs identify existing entries, not current hook-install evidence. All HR01/HR02-specific outputs are outside scope.

Saved-source production coverage and partial older-research coverage are deliberately separate. Each referenced source/line has a SHA-256 in coverage.json. Proposed missing fields remain unimplemented.

## CASTLE-01 — Single deployed hero contribution
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Bind exactly one deploy/bench action to one contributor transition; HR01-owned evidence not inspected.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-02 — Second hero and carrier swap
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Record unchanged loadout and the two carrier IDs across swap; do not infer eligible registration from saved UIDs.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-03 — Tower contributor eligibility
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Runtime tower class/component and lifecycle transition needed, not only configType.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-04 — Captain and cannon eligibility
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Captain and cannon must be separate trials with actual runtime class and contributor keys.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-05 — Summon lifecycle eligibility
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Spawn/despawn identity and owner-to-contributor relation are absent from the general sampler.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-06 — General versus melee/ranged branch
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Actual incoming attacker flags and chosen pool must be bound to each Castle hit; reserved HR01 review.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-07 — Elite/Boss precedence
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Unequal special pools and observed classification are necessary controls; defense snapshot alone is insufficient.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-08 — Diminishing returns and high points
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Record exact input pool values and native arithmetic result for each trial; do not derive a full incoming route from helper output.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-09 — Fractional rounding and tiny hits
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: Exact intermediate float values or bit representations must accompany per-hit IDs; formatting precision is not a rounding test.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## CASTLE-10 — Full-preset contributor audit
Owner: higher-reasoning HR01. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01-specific evidence deliberately not assessed.
Specific gap: All ten saved presets are available statically; the actual active runtime roster and contributors must be captured per trial.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| contributor keys and source class | not-recorded-by-audited-producer | reserved-not-audited | CONTRIBUTOR |
| Total and EquipmentTotal before/after | partial | reserved-not-audited | CASTLE_POOLS |
| Castle base/max/current HP | not-recorded-by-audited-producer | partial | CASTLE_HP |
| incoming raw/final damage | not-recorded-by-audited-producer | reserved-not-audited | CASTLE_INCOMING |
| attacker numeric ID and classification flags | not-recorded-by-audited-producer | reserved-not-audited | ATTACKER_FLAGS |
| selected special pool and mitigation rates | partial | reserved-not-audited | SELECTED_POOL |
| all nested damage/heal/shield calls and float intermediates | not-recorded-by-audited-producer | partial | NESTED_STAGES |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **CONTRIBUTOR: Contributor key, source class and lifecycle** [production=absent; research=reserved-not-audited]
  Available: Production defense sampler reads totals, not contributor registration records.
  Missing/limited: No per-contributor key/type/register/remove event in the audited collector. HR01-specific telemetry not assessed.
  Evidence: defense-agent.js:30.
  Proposed fields only: contributorKey, sourceClass, sourceHeroId, lifecycleEvent, before, after.
- **CASTLE_POOLS: Total/EquipmentTotal before and after** [production=partial; research=reserved-not-audited]
  Available: Periodic defense events carry four DR point fields from _total.
  Missing/limited: No full12-field Total or EquipmentTotal, no transition pairing or before/after in audited production sampler.
  Evidence: defense-agent.js:18; defense-agent.js:21.
  Proposed fields only: TotalBefore, TotalAfter, EquipmentTotalBefore, EquipmentTotalAfter.
- **CASTLE_HP: Castle base/current/max HP at each change** [production=internal-only; research=partial]
  Available: Recovery reads current HP internally; older researchstatus returns current/max HP at invocation.
  Missing/limited: Production emits delta only; base HP absent. RPC endpoints are not per-action transition telemetry. HR01-specific transition coverage excluded.
  Evidence: recovery-hooks.js:9; research/combat-research-agent.js:18.
  Proposed fields only: baseMaxHP, currentHPBefore, currentHPAfter, maxHPBefore, maxHPAfter, fillToFull.
- **CASTLE_INCOMING: Raw/final incoming Castle damage** [production=absent; research=reserved-not-audited]
  Available: No Castle TakeDamage emitter in audited production or older research agent.
  Missing/limited: Enemy HP-loss events cannot stand in for Castle incoming damage. HR01 incoming stages are not assessed.
  Evidence: live-agent.js:29.
  Proposed fields only: attackerId, rawCastleDamage, resolvedCastleDamage, stageId, castleHpBefore, castleHpAfter.
- **ATTACKER_FLAGS: Attacker monster ID and classification** [production=absent; research=reserved-not-audited]
  Available: enemyLifeId identifies a damage receiver lifetime; ownerId identifies a hero owner when known.
  Missing/limited: No emitted numeric attacker MonsterConfig ID, rarity/enhancement/ranged predicate results in audited collector. Do not infer them from visuals or hero owner.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: attackerLifeId, monsterConfigId, runtimeRarity, isRanged, parentEnhanced, selectedCategory.
- **SELECTED_POOL: Per-hit chosen special pool and rates** [production=partial; research=reserved-not-audited]
  Available: Defense snapshot emits general/boss points and rates plus bossCombinedRate.
  Missing/limited: It is not an observed chosen pool for an actual incoming hit; no category decision or per-hit intermediate result.
  Evidence: defense-agent.js:8.
  Proposed fields only: hitId, usedSpecialBossTrack, usedSpecialRangedTrack, generalRate, specialRate, specialPoints.
- **NESTED_STAGES: Nested damage, recovery, shields and float stages** [production=internal-only; research=partial]
  Available: Production subtracts nested same-target/resource deltas internally; older research records scalar snapshots and incoming helper evaluations.
  Missing/limited: No serialized complete parent/child graph, shield events or Castle binary32 stages. Scalar enemy snapshots do not replace Castle mitigation stages.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:9; research/combat-research-agent.js:13.
  Proposed fields only: hitId, parentHitId, stageName, float32Before, float32After, shieldDelta.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-01 — Single critical basic hit
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Need known crit flag, depleted Castle HP and actual resource boundary values for a positive-heal trial.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **CRIT: Observed critical flag** [production=partial; research=partial]
  Available: LogIncomingHit can populate damage.crit Boolean; scalar research records isCritical.
  Missing/limited: Optional/unknown when no matching log callback; no bool must remain unknown. Scalar preview crit is not always a uniquely paired hit crit.
  Evidence: live-agent.js:31; research/combat-research-agent.js:9.
  Proposed fields only: critKnown, isCritical, hitId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-02 — Noncritical and skill controls
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Record skill/basic context and known critical status independently; source label alone is not a verified skill ID.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **CRIT: Observed critical flag** [production=partial; research=partial]
  Available: LogIncomingHit can populate damage.crit Boolean; scalar research records isCritical.
  Missing/limited: Optional/unknown when no matching log callback; no bool must remain unknown. Scalar preview crit is not always a uniquely paired hit crit.
  Evidence: live-agent.js:31; research/combat-research-agent.js:9.
  Proposed fields only: critKnown, isCritical, hitId.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-03 — AoE frequency
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Bind all target impacts to the same root/AoE attack to compare one versus three targets.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-04 — Same versus fresh volley
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: sameVolley argument and stable shared restore-state identity are not emitted by the production collector.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-05 — Flat and percentage recovery pieces
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Separate flat/percentage requested components before resource capping; total actual delta alone is insufficient.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-06 — Multiple affixes and copies
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Identify per-item roll UID and allowed invocation count before interpreting duplicate affixes.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-07 — Rapid Fire child
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000428.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Rapid Fire checks are batched; observe successful enqueue and child firing with origin ID.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-08 — Chain child
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: A chain owner scope does not identify its originating attack or determine restoration eligibility.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-09 — Ice Rift child
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Ice Rift wrapper/suppression scope presence is not an eligibility-guard outcome.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-10 — Summon critical control
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Explicit summon owner is available on selected hit routes, but summon instance/root attack and known crit are needed.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **CRIT: Observed critical flag** [production=partial; research=partial]
  Available: LogIncomingHit can populate damage.crit Boolean; scalar research records isCritical.
  Missing/limited: Optional/unknown when no matching log callback; no bool must remain unknown. Scalar preview crit is not always a uniquely paired hit crit.
  Evidence: live-agent.js:31; research/combat-research-agent.js:9.
  Proposed fields only: critKnown, isCritical, hitId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-11 — Tower basic hit
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Verify runtime tower carrier and its actual basic-hit source; saved class is only setup evidence.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-12 — Cannon basic hit
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Verify cannon carrier/gear support and actual fired/hit sequence; do not assume hero behavior applies.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-13 — Immune, miss and zero damage
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: A missing positive damage event cannot distinguish miss, immunity, zero or skipped callback.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **NEGATIVE: Zero-damage, miss, immune and failed outcomes** [production=absent; research=partial]
  Available: Recovery emits actual zeros; research hit-input may record entry even when no positive damage follows.
  Missing/limited: Production drops amount<=0, and research lacks explicit terminal miss/immune/zero outcomes. Missing damage event cannot be classified as immunity or miss.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:13.
  Proposed fields only: attemptId, attemptKind, targetLifeId, outcome, zeroReason, actualDamage.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-14 — Cap-limited and full-resource requests
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Recovery zeros are recorded, but request/max/before/after are needed to distinguish full cap versus other zero outcomes.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-15 — Mana spend and regen overlap
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Passive regen has source notes; spending needs a separate actual cost event and resource boundaries.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RESTORE-16 — Auto skill and delayed effects
Owner: higher-reasoning HR04. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: Global or setup-specific affix IDs; use original candidate references.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Auto/delayed success, failed casts and inherited contexts require exact child/cast identities and cooldown state.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| fired/resolved/projectile-hit timestamps | partial | partial | CLOCK, COMBAT_TIMES |
| root attack ID, child ID, volley and restore-state identity | not-recorded-by-audited-producer | partial | PARENT_IDS, VOLLEY, LATCHES |
| normal/direct/copy/summon flags | partial | partial | CONTEXT_FLAGS |
| CanTriggerEquipmentNormalAttackRestore and suppression guards | not-recorded-by-audited-producer | partial | RESTORE_GUARDS |
| criticalHealApplied/percentManaApplied before/after | not-recorded-by-audited-producer | partial | LATCHES |
| equipment UID, roll IDs, requested piece amounts | partial | partial | LOADOUT, REQUESTED_RECOVERY |
| terminal Heal/RestoreMP actual before/after deltas | partial | partial | RECOVERY_DELTA, RESOURCE_VALUES |
| unit/system ActorKey and item note | recorded-conditional | partial | RECOVERY_SOURCE |
| passive regen and resource spend logged separately | partial | partial | PASSIVE_REGEN, RESOURCE_SPEND |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **COMBAT_TIMES: Fired/resolved/projectile-hit event times** [production=partial; research=partial]
  Available: Positive damage event t is available. Older research wraps selected fired/resolved/projectile methods with enter/leave.
  Missing/limited: Production proc batching collapses individual times; no complete shot launch/impact sequence or exact animation event.
  Evidence: live-agent.js:8; research/combat-research-agent.js:6; research/combat-research-agent.js:7.
  Proposed fields only: attackFiredTime, attackResolvedTime, projectileHitTime, eventId.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **VOLLEY: Same-volley state and durable identity** [production=absent; research=partial]
  Available: Older research logs BeginWeaponAttack call scope and some AttackState/restoreState pointers.
  Missing/limited: It does not record sameVolley argument; pointers may be reused and are not durable volley IDs.
  Evidence: research/combat-research-agent.js:6; research/combat-research-agent.js:16.
  Proposed fields only: sameVolley, volleyId, attackStateGeneration, restoreStateGeneration.
- **LATCHES: Critical-HP and percent-Mana latches before/after** [production=absent; research=partial]
  Available: Research GetCurrentAttack observations contain criticalHealApplied and percentManaApplied values.
  Missing/limited: Getter observations do not bracket each mutation; complete before/after pairs and stable shared-state generations missing.
  Evidence: research/combat-research-agent.js:16.
  Proposed fields only: criticalHealBefore, criticalHealAfter, percentManaBefore, percentManaAfter, restoreStateId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **RESTORE_GUARDS: Restore eligibility and suppression guards** [production=absent; research=partial]
  Available: Older research can record invocation of WithEquipmentNormalAttackRestoreSuppressed/WithCarriedNormalAttackContext.
  Missing/limited: No captured return of CanTriggerEquipmentNormalAttackRestore or every individual skip decision; seeing wrapper scope does not prove outcome.
  Evidence: research/combat-research-agent.js:6.
  Proposed fields only: restoreAllowed, suppressed, guardName, guardResult, skipReason.
- **REQUESTED_RECOVERY: Per-item flat/percentage requested recovery pieces** [production=absent; research=absent-in-assessed-files]
  Available: Saved raw affixes are available in static candidates; ActorKey/item note is emitted at terminal recovery.
  Missing/limited: No requested amount argument, flat/percentage component split, eligible piece count or exact equipment UID on the recovery event.
  Evidence: recovery-hooks.js:12; research/test-matrices.json:63.
  Proposed fields only: equipmentUid, attributeId, requestedFlat, requestedPercentPoints, resolvedMaximum, requestedAmount.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **RESOURCE_VALUES: Resource before/after/max values** [production=internal-only; research=partial]
  Available: Before and after floats are read inside terminal hooks; researchstatus can read current/max HP/MP at capture boundaries.
  Missing/limited: Terminal event serializes amount only, not before/after/max. Capture-boundary snapshots do not establish per-call cap-limited state.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:12; research/combat-research-agent.js:18.
  Proposed fields only: resourceBefore, resourceAfter, resourceMaximum, requestedAmount.
- **RECOVERY_SOURCE: Unit/system ActorKey and item note** [production=emitted-conditional; research=partial]
  Available: Terminal recovery events preserve sourceActorKey/sourceNote/sourceDisplayName; u: numeric IDs map to owner when source IsUnit.
  Missing/limited: Item note identifies a source label, not unique equipment UID or triggering hit; unresolved sources remain unattributed.
  Evidence: recovery-hooks.js:8; recovery-hooks.js:12.
  Proposed fields only: equipmentUid, triggerHitId.
- **PASSIVE_REGEN: Passive regeneration source separation** [production=emitted-conditional; research=partial]
  Available: Archived fixture has s:castleRegen actual MP deltas separate from unit sources.
  Missing/limited: No full mana budget or per-frame source schedule; source note is not an independently measured regen formula.
  Evidence: recovery-hooks.js:12.
  Proposed fields only: regenTickId, resourceBefore, resourceAfter.
- **RESOURCE_SPEND: HP/MP spending and costs** [production=absent; research=absent-in-assessed-files]
  Available: No spend event emitted by audited hooks.
  Missing/limited: TryConsumeMP/cast cost and HP sacrifice are not observed. Recovery-only deltas cannot separate concurrent spending.
  Evidence: recovery-hooks.js:9; EVENT_SCHEMA.md:15.
  Proposed fields only: spendEventId, resource, spentAmount, reason, castId, before, after.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-01 — Radiant Combat and Time Bard
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000465, 1006, 100601.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Crit-rate-scaled reduction versus chance-based wording requires actual timer mutations and cast results, not proc checks.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **CRIT: Observed critical flag** [production=partial; research=partial]
  Available: LogIncomingHit can populate damage.crit Boolean; scalar research records isCritical.
  Missing/limited: Optional/unknown when no matching log callback; no bool must remain unknown. Scalar preview crit is not always a uniquely paired hit crit.
  Evidence: live-agent.js:31; research/combat-research-agent.js:9.
  Proposed fields only: critKnown, isCritical, hitId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-02 — Command Aura and Hen Gen
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000441, 1018, 101801.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Need actual row/aura recipients and Attack/Crit before/after; static slots alone cannot establish redundancy.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **AURA_STATE: Aura membership, position, range and expiry** [production=absent; research=absent-in-assessed-files]
  Available: Saved slots exist in static trial candidates.
  Missing/limited: No current position/row/range/expiry/effective aura membership snapshots in audited events. Static slots do not prove active aura range.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: auraId, carrierId, recipientId, row, position, distance, inRange, expiry.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-03 — Thunder Mark and Spirit Link
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000427, 20000457, 100013.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Mark counters, true component and actual paralysis outcome require dedicated transitions.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **DAMAGE_COMPONENTS: Ordinary/independent/true damage component allocation** [production=absent; research=partial]
  Available: Research scalar debug captures final/independent fields; production accounts total observed HP loss.
  Missing/limited: No universally paired ordinary/true component shares or source-specific bypass decisions. Scalar preview/debug terms are not actual terminal component allocations.
  Evidence: research/combat-research-agent.js:9; live-agent.js:30.
  Proposed fields only: hitId, ordinaryRequested, trueRequested, actualOrdinary, actualTrue, componentSource.
- **CONTROL_OUTCOME: Confirmed control attempts and landed/immune/failed outcome** [production=schema-only; research=absent-in-assessed-files]
  Available: Meter validates/aggregates control events from potential adapters.
  Missing/limited: Audited collector emits none. False proc return/no damage cannot establish immunity, failed CC or a confirmed control attempt.
  Evidence: EVENT_SCHEMA.md:57; meter.mjs:31.
  Proposed fields only: attemptId, effectId, attemptConfirmed, outcome, targetLifeId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-04 — Paralyzing Strike eligibility
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000418, 100006, 100013.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Shock prerequisite and confirmed status application/immune outcome must be recorded separately from TryProc entry.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **CONTROL_OUTCOME: Confirmed control attempts and landed/immune/failed outcome** [production=schema-only; research=absent-in-assessed-files]
  Available: Meter validates/aggregates control events from potential adapters.
  Missing/limited: Audited collector emits none. False proc return/no damage cannot establish immunity, failed CC or a confirmed control attempt.
  Evidence: EVENT_SCHEMA.md:57; meter.mjs:31.
  Proposed fields only: attemptId, effectId, attemptConfirmed, outcome, targetLifeId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-05 — Moonlit Reverie and Rend
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000507, 100008.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Record tick identity versus stack change to distinguish an extra tick from a newly applied Rend stack.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-06 — Fire/Poison interactions
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 100003, 100007.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Poison credit shares partly cover damage ownership, not full status snapshot/detonation/retention/true conversion.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **DAMAGE_COMPONENTS: Ordinary/independent/true damage component allocation** [production=absent; research=partial]
  Available: Research scalar debug captures final/independent fields; production accounts total observed HP loss.
  Missing/limited: No universally paired ordinary/true component shares or source-specific bypass decisions. Scalar preview/debug terms are not actual terminal component allocations.
  Evidence: research/combat-research-agent.js:9; live-agent.js:30.
  Proposed fields only: hitId, ordinaryRequested, trueRequested, actualOrdinary, actualTrue, componentSource.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-07 — Summon Frenzy duplicate stacking
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000513.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Need summon instance inherited stats and one/two-copy setup revision; owner damage alone cannot prove inheritance or stacking.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-08 — Advanced Summoning with Frenzy
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000513, 20000514, 3005.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Count/lifetime/replacement and Archangel membership/range/expiry require state transitions, not only damage events.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **AURA_STATE: Aura membership, position, range and expiry** [production=absent; research=absent-in-assessed-files]
  Available: Saved slots exist in static trial candidates.
  Missing/limited: No current position/row/range/expiry/effective aura membership snapshots in audited events. Static slots do not prove active aura range.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: auraId, carrierId, recipientId, row, position, distance, inRange, expiry.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## GEAR-09 — General retrigger matrix
Owner: higher-reasoning HR05/HR06/HR08. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 20000428.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: One parent/child graph per numeric effect must include attempted, scheduled, canceled and non-damaging results.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| effective stat pools | not-recorded-by-audited-producer | partial | EFFECTIVE_STATS |
| event dispatch fired/resolved/direct/copy | partial | partial | DISPATCH, CONTEXT_FLAGS |
| source/parent IDs | partial | partial | PARENT_IDS, ENEMY_DELTA |
| eligibility check, scheduled child and actual activation | partial | partial | PROC_CHECK, PROC_SUCCESS, SCHEDULED_CHILD |
| cooldown timer writes and ICD state | not-recorded-by-audited-producer | not-found-in-assessed-research | COOLDOWN |
| status/summon state before/after | partial | partial | STATUS_STATE, SUMMON_STATE |
| actual HP/resource delta | recorded-conditional | partial | ENEMY_DELTA, RECOVERY_DELTA |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **EFFECTIVE_STATS: Effective Attack/Crit/bonus pools per carrier** [production=absent; research=partial]
  Available: Research damage-snapshot serializes selected NormalAttackDamageDebug fields and multiplier terms.
  Missing/limited: No production effective-stat event or guaranteed all-carrier before/after stat pools; saved gear is not effective runtime stats.
  Evidence: research/combat-research-agent.js:9.
  Proposed fields only: actorId, statRevision, attackPower, critRate, critMultiplier, damagePools, before, after.
- **DISPATCH: Fired/resolved/direct/copy dispatch path** [production=partial; research=partial]
  Available: Production observes selected proc/direct/source scopes. Research wraps selected fired/resolved and carried/suppressed contexts.
  Missing/limited: Not a complete callback path, no every-handler arguments/return outcomes, delayed context or all numeric skill IDs.
  Evidence: live-agent.js:35; research/combat-research-agent.js:6.
  Proposed fields only: dispatcherEventId, handler, skillGroupId, inputContext, result, parentAttackId.
- **CONTEXT_FLAGS: Normal/direct/copy/summon context flags** [production=partial; research=partial]
  Available: Production source fallback can label normal/direct/summon; research PreparedHit records normal, critical and equipmentApplied.
  Missing/limited: Fallback labels are not separate raw flags; copy/suppression/summon state at the exact hit is incomplete and inherited context may mislead.
  Evidence: live-agent.js:30; research/combat-research-agent.js:15.
  Proposed fields only: isNormal, isDirect, isCopy, isSummon, contextOrigin.
- **PARENT_IDS: Root attack, child, projectile and parent IDs** [production=absent; research=partial]
  Available: Production event id and enemyLifeId exist. Older research has synchronous traceId/parentTraceId and prepared commit frames.
  Missing/limited: Event id is not root attack ID; synchronous trace ancestry does not propagate through delayed jobs or uniquely identify projectile/volley lineage.
  Evidence: live-agent.js:13; research/combat-research-agent.js:7; research/combat-research-agent.js:15.
  Proposed fields only: rootAttackId, attackId, parentAttackId, projectileId, scheduledChildId.
- **ENEMY_DELTA: Actual enemy HP loss and source ownership** [production=emitted-conditional; research=partial]
  Available: Positive damage records contain actual amount, enemyLifeId and source/owner evidence where available; unknown/conflicts retained.
  Missing/limited: Not all owners/procs resolved. Internal before/after values and complete nested identities are not emitted. No event for amount<=0.
  Evidence: live-agent.js:30; live-agent.js:30.
  Proposed fields only: hitId, hpBefore, hpAfter, parentHitId, sourceGroupId.
- **PROC_CHECK: Proc runtime checks** [production=emitted-conditional; research=partial]
  Available: Selected TryProc calls emit stage:attempt, aggregated by owner/proc/stage.
  Missing/limited: These are runtime checks, not confirmed eligible attempts; numeric group ID, RNG draw, guard and exact individual time are missing.
  Evidence: live-agent.js:25.
  Proposed fields only: checkId, groupId, eligible, skipReason, rngRoll, eventTime.
- **PROC_SUCCESS: Successful effect activation** [production=partial; research=partial]
  Available: stage:activation is emitted when a synchronous proc scope produces positive measured HP loss.
  Missing/limited: Misses, control-only, stat-only and delayed successes not captured as successful activations; nested scopes can overlap. Not a complete proc-success counter.
  Evidence: live-agent.js:25.
  Proposed fields only: activationId, effectKind, success, scheduledChildIds, noDamageSuccess.
- **SCHEDULED_CHILD: Scheduled extra shots/skills and async parentage** [production=absent; research=absent-in-assessed-files]
  Available: No enqueue/dequeue event in audited sources.
  Missing/limited: Scheduling success/failure, delay, cancellation and parent propagation missing; a TryProc call does not prove enqueue.
  Evidence: live-agent.js:25; research/combat-research-agent.js:7.
  Proposed fields only: scheduledChildId, parentAttackId, scheduledAt, dueAt, startedAt, cancelReason.
- **COOLDOWN: Cooldown timer mutations and ICD state** [production=absent; research=absent-in-assessed-files]
  Available: TryProcAutoCore scopes exist; no timer state is serialized.
  Missing/limited: No cooldown remaining/nextAllowedTime/reset/reduction/cast-busy/cost outcome captured in audited events.
  Evidence: live-agent.js:35.
  Proposed fields only: cooldownBefore, cooldownAfter, nextAllowedTime, resetReason, castResult, castBusy.
- **STATUS_STATE: Status stacks, source snapshots, expiry and transitions** [production=partial; research=partial]
  Available: Production status source labels and conditional poison credit allocations exist. Selected poison residual fixture includes per-runtime contribution/owner candidates.
  Missing/limited: Neither damage labels nor credit allocations establish full status application, stack count/cap, refresh, remaining duration, removal or detonation state.
  Evidence: attribution-hooks.js:10; attribution-hooks.js:47.
  Proposed fields only: receiverId, buffId, stackCountBefore, stackCountAfter, sourceSnapshot, expiry, removalReason.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.
- **RECOVERY_DELTA: Actual terminal HP/MP recovery including zero** [production=emitted-conditional; research=partial]
  Available: Terminal Heal/RestoreMP emit actual:true, resource, amount, owner and notes, subtracting nested deltas.
  Missing/limited: Available only if optional ABI/signature hooks install; positive request may yield zero. Does not identify triggering attack by itself.
  Evidence: recovery-hooks.js:12; recovery-hooks.js:6.
  Proposed fields only: recoveryEventId, triggerAttackId.
- **NEGATIVE: Zero-damage, miss, immune and failed outcomes** [production=absent; research=partial]
  Available: Recovery emits actual zeros; research hit-input may record entry even when no positive damage follows.
  Missing/limited: Production drops amount<=0, and research lacks explicit terminal miss/immune/zero outcomes. Missing damage event cannot be classified as immunity or miss.
  Evidence: live-agent.js:30; recovery-hooks.js:12; research/combat-research-agent.js:13.
  Proposed fields only: attemptId, attemptKind, targetLifeId, outcome, zeroReason, actualDamage.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RIFT-Fallen-Angel — Fallen Angel
Owner: higher-reasoning HR09. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 9017, 97004.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Preserve actual monster/dungeon identity and invulnerability windows; duplicate English names do not identify the runtime boss.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| item2 inventory mutations and reason codes | not-recorded-by-audited-producer | not-found-in-assessed-research | REWARD |
| enemy death/award parent IDs | partial | partial | DEATH, AWARD_PARENT |
| Mirror2010 copied-skill owner | partial | partial | MIRROR_COPY |
| Solar2013 groups201301/201302 context | partial | not-found-in-assessed-research | SOLAR_CONTEXT |
| boss HP and invulnerability | not-recorded-by-audited-producer | partial | BOSS_HP, INVULNERABILITY |
| elapsed clock and terminal victory/defeat | partial | partial | CLOCK, ENCOUNTER |
| adds killed versus boss damage | partial | partial | DEATH, ADDS_BOSS |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **REWARD: Actual item2 award mutation and reason** [production=schema-only; research=absent-in-assessed-files]
  Available: Meter accepts reward amounts/resources.
  Missing/limited: No actual award adapter, item2 mutation event, reason or inventory spend separation. Deaths and visual gain tips do not prove diamond rewards.
  Evidence: EVENT_SCHEMA.md:16; EVENT_SCHEMA.md:26.
  Proposed fields only: awardId, itemId, amount, reason, resourceBefore, resourceAfter, causeEventId.
- **DEATH: Enemy death and lethal ownership** [production=emitted-conditional; research=partial]
  Available: Die transitions produce enemyLifeId and confirmed lethal owner where known; rewardCreditVerified:false.
  Missing/limited: No numeric monster/boss classification, precise killing damage event ID or reward parent relationship.
  Evidence: live-agent.js:34; live-agent.js:34.
  Proposed fields only: deathEventId, monsterConfigId, bossFlag, lethalHitId.
- **AWARD_PARENT: Death/award parent-event linkage** [production=absent; research=absent-in-assessed-files]
  Available: Enemy lifetime ID can group death and damage, not attribute a reward.
  Missing/limited: No emitted award event or exact causal award/death/hit IDs; matching clocks are insufficient.
  Evidence: live-agent.js:34.
  Proposed fields only: awardId, causeDeathId, causeHitId, enemyLifeId.
- **MIRROR_COPY: Mirror copied-skill origin and owning carrier** [production=partial; research=partial]
  Available: Generic direct/source owner context and static preset IDs exist; research can note carried context scope.
  Missing/limited: No dedicated Mirror copy begin/result, original tower/skill ID, owner override or snapshot event.
  Evidence: live-agent.js:26; research/combat-research-agent.js:6.
  Proposed fields only: copyId, mirrorHeroId, originalTowerId, originalSkillGroupId, damageOwnerId.
- **SOLAR_CONTEXT: Solar2013 groups201301/201302 context** [production=snapshot-only; research=absent-in-assessed-files]
  Available: Prepared test definition records Solar/group IDs as planned context.
  Missing/limited: No dedicated active-window/enhancement/award-source event in audited collector. Source labels do not establish those group conditions.
  Evidence: research/test-matrices.json:97332.
  Proposed fields only: solarInstanceId, activeSkill201301Window, enhancement201302State, deathId, awardId.
- **BOSS_HP: Identified boss current/max HP** [production=schema-only; research=partial]
  Available: Meter supports vitals target:boss; research hit-input reads receiver HP and damage-snapshot target maxHp.
  Missing/limited: No production vitals emitter or consistent numeric boss/dungeon identity attached. Generic enemy HP is not identified-boss health telemetry.
  Evidence: EVENT_SCHEMA.md:21; research/combat-research-agent.js:13; research/combat-research-agent.js:9.
  Proposed fields only: bossLifeId, monsterConfigId, dungeonId, hp, maxHp.
- **INVULNERABILITY: Boss invulnerability and immunity windows** [production=absent; research=absent-in-assessed-files]
  Available: No invulnerability transition event in audited sources.
  Missing/limited: No phase/window start/end, damage-immunity reason or attack availability recorded.
  Evidence: live-agent.js:30.
  Proposed fields only: targetLifeId, invulnerableBefore, invulnerableAfter, phase, reason.
- **ENCOUNTER: Encounter/game elapsed time, pause and victory/defeat** [production=schema-only; research=absent-in-assessed-files]
  Available: Monotonic event t exists; meter accepts encounter and pause control events.
  Missing/limited: No production explicit encounter/pause/outcome emitter. Heartbeat and recording duration do not prove game elapsed time or battle termination reason.
  Evidence: EVENT_SCHEMA.md:26; EVENT_SCHEMA.md:20; EVENT_SCHEMA.md:19.
  Proposed fields only: encounterId, dungeonId, gameElapsed, paused, outcome, startTime, endTime.
- **ADDS_BOSS: Adds killed versus boss damage classification** [production=partial; research=absent-in-assessed-files]
  Available: Damage/death events share enemyLifeId.
  Missing/limited: No emitted numeric monster ID or boss/add flag to partition those events; names/config cannot identify arbitrary pointer lifetimes.
  Evidence: live-agent.js:30; live-agent.js:34.
  Proposed fields only: enemyLifeId, monsterConfigId, isBoss, spawnRole, encounterId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RIFT-Pirate-King — Pirate King
Owner: higher-reasoning HR09. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 9021, 9022, 9023.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: Record ship/boss lifecycle or replacement identities and award cause without inferring phase behavior from descriptions.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| item2 inventory mutations and reason codes | not-recorded-by-audited-producer | not-found-in-assessed-research | REWARD |
| enemy death/award parent IDs | partial | partial | DEATH, AWARD_PARENT |
| Mirror2010 copied-skill owner | partial | partial | MIRROR_COPY |
| Solar2013 groups201301/201302 context | partial | not-found-in-assessed-research | SOLAR_CONTEXT |
| boss HP and invulnerability | not-recorded-by-audited-producer | partial | BOSS_HP, INVULNERABILITY |
| elapsed clock and terminal victory/defeat | partial | partial | CLOCK, ENCOUNTER |
| adds killed versus boss damage | partial | partial | DEATH, ADDS_BOSS |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **REWARD: Actual item2 award mutation and reason** [production=schema-only; research=absent-in-assessed-files]
  Available: Meter accepts reward amounts/resources.
  Missing/limited: No actual award adapter, item2 mutation event, reason or inventory spend separation. Deaths and visual gain tips do not prove diamond rewards.
  Evidence: EVENT_SCHEMA.md:16; EVENT_SCHEMA.md:26.
  Proposed fields only: awardId, itemId, amount, reason, resourceBefore, resourceAfter, causeEventId.
- **DEATH: Enemy death and lethal ownership** [production=emitted-conditional; research=partial]
  Available: Die transitions produce enemyLifeId and confirmed lethal owner where known; rewardCreditVerified:false.
  Missing/limited: No numeric monster/boss classification, precise killing damage event ID or reward parent relationship.
  Evidence: live-agent.js:34; live-agent.js:34.
  Proposed fields only: deathEventId, monsterConfigId, bossFlag, lethalHitId.
- **AWARD_PARENT: Death/award parent-event linkage** [production=absent; research=absent-in-assessed-files]
  Available: Enemy lifetime ID can group death and damage, not attribute a reward.
  Missing/limited: No emitted award event or exact causal award/death/hit IDs; matching clocks are insufficient.
  Evidence: live-agent.js:34.
  Proposed fields only: awardId, causeDeathId, causeHitId, enemyLifeId.
- **MIRROR_COPY: Mirror copied-skill origin and owning carrier** [production=partial; research=partial]
  Available: Generic direct/source owner context and static preset IDs exist; research can note carried context scope.
  Missing/limited: No dedicated Mirror copy begin/result, original tower/skill ID, owner override or snapshot event.
  Evidence: live-agent.js:26; research/combat-research-agent.js:6.
  Proposed fields only: copyId, mirrorHeroId, originalTowerId, originalSkillGroupId, damageOwnerId.
- **SOLAR_CONTEXT: Solar2013 groups201301/201302 context** [production=snapshot-only; research=absent-in-assessed-files]
  Available: Prepared test definition records Solar/group IDs as planned context.
  Missing/limited: No dedicated active-window/enhancement/award-source event in audited collector. Source labels do not establish those group conditions.
  Evidence: research/test-matrices.json:97332.
  Proposed fields only: solarInstanceId, activeSkill201301Window, enhancement201302State, deathId, awardId.
- **BOSS_HP: Identified boss current/max HP** [production=schema-only; research=partial]
  Available: Meter supports vitals target:boss; research hit-input reads receiver HP and damage-snapshot target maxHp.
  Missing/limited: No production vitals emitter or consistent numeric boss/dungeon identity attached. Generic enemy HP is not identified-boss health telemetry.
  Evidence: EVENT_SCHEMA.md:21; research/combat-research-agent.js:13; research/combat-research-agent.js:9.
  Proposed fields only: bossLifeId, monsterConfigId, dungeonId, hp, maxHp.
- **INVULNERABILITY: Boss invulnerability and immunity windows** [production=absent; research=absent-in-assessed-files]
  Available: No invulnerability transition event in audited sources.
  Missing/limited: No phase/window start/end, damage-immunity reason or attack availability recorded.
  Evidence: live-agent.js:30.
  Proposed fields only: targetLifeId, invulnerableBefore, invulnerableAfter, phase, reason.
- **ENCOUNTER: Encounter/game elapsed time, pause and victory/defeat** [production=schema-only; research=absent-in-assessed-files]
  Available: Monotonic event t exists; meter accepts encounter and pause control events.
  Missing/limited: No production explicit encounter/pause/outcome emitter. Heartbeat and recording duration do not prove game elapsed time or battle termination reason.
  Evidence: EVENT_SCHEMA.md:26; EVENT_SCHEMA.md:20; EVENT_SCHEMA.md:19.
  Proposed fields only: encounterId, dungeonId, gameElapsed, paused, outcome, startTime, endTime.
- **ADDS_BOSS: Adds killed versus boss damage classification** [production=partial; research=absent-in-assessed-files]
  Available: Damage/death events share enemyLifeId.
  Missing/limited: No emitted numeric monster ID or boss/add flag to partition those events; names/config cannot identify arbitrary pointer lifetimes.
  Evidence: live-agent.js:30; live-agent.js:34.
  Proposed fields only: enemyLifeId, monsterConfigId, isBoss, spawnRole, encounterId.
- **SUMMON_STATE: Summon instance/count/lifetime/inheritance state** [production=partial; research=absent-in-assessed-files]
  Available: Production summon ApplyHit supplies explicit HeroUnit owner for synchronous damage.
  Missing/limited: No serialized summon instance identity/spawn/despawn/count/replacement/lifetime/inherited-stat snapshot; owner is not entity lifecycle.
  Evidence: attribution-hooks.js:12.
  Proposed fields only: summonId, ownerId, spawnTime, expiry, count, replaceReason, inheritedStatRevision.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

## RIFT-Prime-Demon — Prime Demon
Owner: higher-reasoning HR09. Execution state: not-assessed-by-this-audit; original definition is not a live completion tracker.
Numeric IDs: 9024, 9025, 9026.
Scope: HR01/HR02-owned resources deliberately not assessed.
Specific gap: A comparison before/after60s needs actual game elapsed time, termination and add/boss partition, not only capture duration.

| Required signal | Audited production | Assessed older research | Signal IDs |
|---|---|---|---|
| item2 inventory mutations and reason codes | not-recorded-by-audited-producer | not-found-in-assessed-research | REWARD |
| enemy death/award parent IDs | partial | partial | DEATH, AWARD_PARENT |
| Mirror2010 copied-skill owner | partial | partial | MIRROR_COPY |
| Solar2013 groups201301/201302 context | partial | not-found-in-assessed-research | SOLAR_CONTEXT |
| boss HP and invulnerability | not-recorded-by-audited-producer | partial | BOSS_HP, INVULNERABILITY |
| elapsed clock and terminal victory/defeat | partial | partial | CLOCK, ENCOUNTER |
| adds killed versus boss damage | partial | partial | DEATH, ADDS_BOSS |

Detailed coverage:
- **CLOCK: Monotonic timestamps** [production=emitted; research=partial]
  Available: Production events carry GetTickCount64 monotonic seconds; selected research scope entries/leaves also carry t.
  Missing/limited: Not an attack launch clock or verified game-pause/elapsed-battle clock; batched proc t is flush time.
  Evidence: live-agent.js:10; live-agent.js:14.
  Proposed fields only: eventTime, clockDomain, observedEventTimeNotFlushTime.
- **BUILD: Build and agent provenance** [production=manifest-only; research=research-metadata]
  Available: capture.mjs guards binary hashes; recording.mjs stores agent hashes and session metadata.
  Missing/limited: Not carried on every event; archived fixture does not establish current hook installation.
  Evidence: capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, buildHashes, agentHashes.
- **LOADOUT: Preset, roster, equipment and affix identity** [production=snapshot-only; research=snapshot-only]
  Available: Prepared matrix contains saved team candidates, UIDs and raw roll IDs/values.
  Missing/limited: No production runtime preset/deploy-state/loadout revision attached to an event; saved membership is not actual contribution.
  Evidence: research/test-matrices.json:50.
  Proposed fields only: trialId, runtimeRoster, loadoutRevision, equipmentUid, attributeId, rawRollValue.
- **TRIAL: Controlled action and trial boundaries** [production=absent; research=absent-in-assessed-files]
  Available: No trial marker emitter found in the audited production/older research sources.
  Missing/limited: No action ID for bench/deploy/equip swap, before/after phase or contamination marker. Reserved observers were not inspected.
  Evidence: live-agent.js:13; EVENT_SCHEMA.md:20.
  Proposed fields only: trialId, actionId, phase, operatorAction, changedVariable, unchangedControls.
- **LOSS: Event loss and installation capabilities** [production=emitted; research=partial]
  Available: Queue overflow and safe-hook errors can emit loss; capabilities/recording metadata describe supported bindings.
  Missing/limited: No loss count does not prove all relevant event paths were hooked. capture.mjs script errors are console output rather than guaranteed loss events. Current running install is not checked.
  Evidence: live-agent.js:14; capture.mjs:1; recording.mjs:6.
  Proposed fields only: recordingId, hookStatus, lossReason, scriptError, coverageVersion.
- **REWARD: Actual item2 award mutation and reason** [production=schema-only; research=absent-in-assessed-files]
  Available: Meter accepts reward amounts/resources.
  Missing/limited: No actual award adapter, item2 mutation event, reason or inventory spend separation. Deaths and visual gain tips do not prove diamond rewards.
  Evidence: EVENT_SCHEMA.md:16; EVENT_SCHEMA.md:26.
  Proposed fields only: awardId, itemId, amount, reason, resourceBefore, resourceAfter, causeEventId.
- **DEATH: Enemy death and lethal ownership** [production=emitted-conditional; research=partial]
  Available: Die transitions produce enemyLifeId and confirmed lethal owner where known; rewardCreditVerified:false.
  Missing/limited: No numeric monster/boss classification, precise killing damage event ID or reward parent relationship.
  Evidence: live-agent.js:34; live-agent.js:34.
  Proposed fields only: deathEventId, monsterConfigId, bossFlag, lethalHitId.
- **AWARD_PARENT: Death/award parent-event linkage** [production=absent; research=absent-in-assessed-files]
  Available: Enemy lifetime ID can group death and damage, not attribute a reward.
  Missing/limited: No emitted award event or exact causal award/death/hit IDs; matching clocks are insufficient.
  Evidence: live-agent.js:34.
  Proposed fields only: awardId, causeDeathId, causeHitId, enemyLifeId.
- **MIRROR_COPY: Mirror copied-skill origin and owning carrier** [production=partial; research=partial]
  Available: Generic direct/source owner context and static preset IDs exist; research can note carried context scope.
  Missing/limited: No dedicated Mirror copy begin/result, original tower/skill ID, owner override or snapshot event.
  Evidence: live-agent.js:26; research/combat-research-agent.js:6.
  Proposed fields only: copyId, mirrorHeroId, originalTowerId, originalSkillGroupId, damageOwnerId.
- **SOLAR_CONTEXT: Solar2013 groups201301/201302 context** [production=snapshot-only; research=absent-in-assessed-files]
  Available: Prepared test definition records Solar/group IDs as planned context.
  Missing/limited: No dedicated active-window/enhancement/award-source event in audited collector. Source labels do not establish those group conditions.
  Evidence: research/test-matrices.json:97332.
  Proposed fields only: solarInstanceId, activeSkill201301Window, enhancement201302State, deathId, awardId.
- **BOSS_HP: Identified boss current/max HP** [production=schema-only; research=partial]
  Available: Meter supports vitals target:boss; research hit-input reads receiver HP and damage-snapshot target maxHp.
  Missing/limited: No production vitals emitter or consistent numeric boss/dungeon identity attached. Generic enemy HP is not identified-boss health telemetry.
  Evidence: EVENT_SCHEMA.md:21; research/combat-research-agent.js:13; research/combat-research-agent.js:9.
  Proposed fields only: bossLifeId, monsterConfigId, dungeonId, hp, maxHp.
- **INVULNERABILITY: Boss invulnerability and immunity windows** [production=absent; research=absent-in-assessed-files]
  Available: No invulnerability transition event in audited sources.
  Missing/limited: No phase/window start/end, damage-immunity reason or attack availability recorded.
  Evidence: live-agent.js:30.
  Proposed fields only: targetLifeId, invulnerableBefore, invulnerableAfter, phase, reason.
- **ENCOUNTER: Encounter/game elapsed time, pause and victory/defeat** [production=schema-only; research=absent-in-assessed-files]
  Available: Monotonic event t exists; meter accepts encounter and pause control events.
  Missing/limited: No production explicit encounter/pause/outcome emitter. Heartbeat and recording duration do not prove game elapsed time or battle termination reason.
  Evidence: EVENT_SCHEMA.md:26; EVENT_SCHEMA.md:20; EVENT_SCHEMA.md:19.
  Proposed fields only: encounterId, dungeonId, gameElapsed, paused, outcome, startTime, endTime.
- **ADDS_BOSS: Adds killed versus boss damage classification** [production=partial; research=absent-in-assessed-files]
  Available: Damage/death events share enemyLifeId.
  Missing/limited: No emitted numeric monster ID or boss/add flag to partition those events; names/config cannot identify arbitrary pointer lifetimes.
  Evidence: live-agent.js:30; live-agent.js:34.
  Proposed fields only: enemyLifeId, monsterConfigId, isBoss, spawnRole, encounterId.

Compatibility/trigger limits: Windows x64 and matching IL2CPP build/signatures/layout for optional hooks. Research-only stack offsets require matching instruction bytes, not transfer to a new build. Source hashes describe saved files, not active collector code already loaded in memory. Snapshot/preset changes must be tied to trial/event IDs; do not infer active roster from ambiguous saved index. Null owner/unknown crit and unobserved resources remain unknown; do not backfill old captures. No loss events does not establish that every relevant path was covered.
Synergy status: Unverified by this coverage audit; presence/labels/counts do not prove compatibility, stacking or eligibility.

