# Event schema and evidence rules

Existing kinds and fields remain supported. `t` is nonnegative monotonic seconds;
events normally have a unique `id`. IDs and enemy lifetime IDs deduplicate replay.
Clock values are not Unix timestamps. Do not join recordings into a single session
without explicit session/encounter boundaries. Each recorded file is independently
replayable. Historical `events.ndjson` may include multiple deliveries/recordings.

| Kind | Required evidence / fields |
| --- | --- |
| damage | `actual:true`, finite nonnegative `amount`: observed enemy HP removed. `ownerId` only from a validated game owner. Optional `source`, `element`, `skillId`, `enemyLifeId`, `encounterId`, boolean `crit`, `ownerBasis`, `attributionReason`, `ownerCandidates`. |
| buff_attribution | `amount`, optional `ownerId`, `buff`. Attribution overlap only; never added to total damage. |
| death | `enemyLifeId`; ownership only when `creditConfirmed:true` and `ownerId` exists. New lifetime ID on pool reuse. Does not prove reward ownership. |
| proc | `proc`, `stage:attempt` or `activation`; only `activationConfirmed:true` counts activations. Positive batched `count` supported. |
| recovery | `resource:hp` or `mp`, `amount`: actual restored, excluding overheal. Enables corresponding recovery metric. |
| reward | `resource:gold`, `diamonds` or `exp`, actual awarded `amount`. Inventory deltas mixed with spending are not valid rewards. |
| capability | `metric`, `available`. Capture heartbeat is not evidence of a crit/restoration/reward. |
| loss | Nonnegative integer `count`; indicates incomplete telemetry. |
| pause | Boolean `paused`; explicit timestamp from a verified pause source. No pauses inferred from a gap in hits. |
| encounter | `phase:start` or `end`, `encounterId`, optional `encounterType`. Start resets health-sample context. |
| vitals | `target:boss` or `castle`, nonnegative `hp`, optional positive `maxHp`. Values must come from actual game health telemetry. |

Control events (`pause`, `encounter`, `vitals`) must arrive in timestamp order.
The current live agent emits damage, deaths, proc observations, capabilities and
losses. Optional terminal recovery hooks and Castle defense sampling add their
observations when bindings match. It does not yet emit rewards, explicit pauses,
encounters or vitals. Their aggregation support is ready for verified future
adapters; the UI shows null/unavailable until evidence is captured.

`duration` excludes explicitly recorded pause intervals; `wallDuration` preserves
elapsed capture time. Historical captures without pause events preserve their
original denominator. The rolling 15-minute kill window continues to use event
time. Survival is only the observed interval between Castle HP samples (a lower
bound until death). Boss time-to-kill is a linear depletion estimate assuming the
same boss; it is not a probability of killing a boss. `bossKillRisk` stays null.

Optional synchronous attribution hooks use catalog-checked signatures. Summon
`ApplyHit` supplies its explicit HeroUnit owner; status hooks supply a buff/source
label without inventing a root owner. Conflicting owner contexts retain unknown
ownership and record both candidates. Original records are never rewritten.

## Reference-style reports and defense sampling

Snapshots include per-unit `damageShare`, `averageHit`, `sources` and `elements`.
Each source/element row includes measured damage, hit count, average hit, DPS and
unit/session shares. Unknown source labels remain unknown; no projectile, death
burst or passive subtype is inferred from a unit name. Crit rate uses only hits
with an observed boolean crit flag.

`procReports` groups existing observations by effect and unit. Its `damageCalls`
are confirmed synchronous damage-producing calls; checks are not CC attempts or
landing outcomes. Their `landingRate` is always null.

Optional `control` events require `effect`, `attemptConfirmed:true`, and an
`outcome` of `landed`, `immune`, `failed` or `unknown`; `count` defaults to one and
must be positive. Unknown outcomes make the landing percentage unavailable.
The current collector does not emit these control-outcome events. False proc
returns or a lack of damage do not prove immunity.

`defense` is an observational Castle stat snapshot with `generalPoints`,
`bossPoints`, `meleePoints`, `rangedPoints`, `generalRate`, `bossRate` and
`bossCombinedRate`. An optional sampler reads discovered Castle bonus fields and
calls the installed game's pure mitigation helper. Build hashes and value-type
layout are checked. Missing bindings leave defense unavailable. Existing captures
without this event have `defense:null`; current save values are never backfilled.
The combined field describes the general and boss stat layers, before other
incoming-damage effects. Ranged/melee DR does not add another layer against bosses.

### Verified poison credit shares

An actual damage event for poison source `100007` may include `allocations: [{ownerId, amount}]` with `ownerId: null` on the parent and `poisonCredit.validated: true`. These are explicit game-reported shares paired with one measured HP-loss hit. Positive finite shares, numeric-string hero IDs, unique owners and a sum no greater than actual damage are required. The unallocated remainder stays unknown. Credits never increase total damage or create extra damage events. No rescaling is applied to fill gaps or repair floating-point excess. Per-unit hits count participation in the measured hit; a shared tick can involve several units, so summing per-unit hit counts is not a count of distinct combat hits. Historical events without allocations retain their original behavior.

The first implementation only enriches previously unknown poison hits. Existing non-null owner assignments are left unchanged; shared ownership on those hits remains a separate accuracy investigation. Native instruction and caller checks disable this optional path when unsupported. Invalid/missing credits retain the original unknown event.

### Non-hero mechanic credits (v0.6)

A measured damage event with no hero owner may contain `mechanicAllocations: [{mechanicId, amount, verified: true, basis, evidence?}]`. Allowed IDs are `poison-mist-defense` (talent 146, poison buff 100007) and `lightning-barrier` (talent 130). Combined hero allocations and mechanic allocations must not exceed actual HP loss; every residual remains unknown. No additional damage event or kill credit is created.

Snapshots expose `mechanics[]` with `ownerId: null`, `heroDamage`, `mechanicDamage`, and genuinely `unattributedDamage`. Hero `units[]` excludes mechanics. The internal aggregation key prefix `mechanic:` is reserved for non-hero bookkeeping and is never a hero ID. Poison evidence includes raw total, measured/native HP return, source contributions and the native binary32 share formula. Pre-existing or ambiguous stacks, missing metadata, exhausted provenance limits, mismatched native shares and numerical excess remain unknown. Historical events without mechanic evidence retain their accounting.

### Poison reconciliation classification (v0.6.1)

`poisonReconciliation` is diagnostic metadata on one existing measured poison damage event. It classifies the full unassigned HP-loss remainder when source provenance and native hero credits are verified but the component partition does not reconcile. It never creates a hero allocation or an accepted mechanic credit. Required fields include `amount` (exact unassigned remainder), `ownerId: null`, `sourceVerified: true`, `status: source-verified-amount-unreconciled`, cause, native candidate amount, partition difference, basis and evidence. Rejected candidates remain rejected.

Snapshot `unattributedDamage` retains its legacy meaning: all unassigned damage. New `roundingResidualDamage` and `unknownOwnershipDamage` separate source-verified reconciliation holds from unknown ownership; their sum is the legacy unassigned total. `poisonReconciliation[]` provides per-cause damage, hits, DPS and signed native share differences. A large held-back component is not the tiny rounding difference. Existing hero/mechanic totals and unit accounting do not change. Legacy recordings without these evidence fields remain unknown.

## Farming extensions (additive; historical rewards remain valid)

Snapshots add `farming.rows[]` for gold/diamonds/exp, with `available`, `total`,
observed coverage, `perMinute`, `perHour`, `windows[60/300]` and evidence-qualified
source rows. Unsupported values are null; `recordedTotal` preserves known totals
when support is disabled. Explicitly supported zero and unavailable are different.

New verified reward publishers use `id`, `actual:true`, per-resource `awardId` and
`sessionId`. Optional `rewardSource` categories require `sourceVerified:true` and
`sourceBasis` along with transaction evidence; otherwise source is unknown. The
same award ID deduplicates nested/wrapper delivery for one resource. A different
session ID requires a new recording and meter. The host tags newly captured reward
events with a capture ID when absent. Existing records are never rewritten.
Resource capabilities are `reward_gold`, `reward_diamonds`, `reward_exp`.
Native reward capture remains disabled pending the exact validation checklist in
[docs/FARMING_CAPTURE_VALIDATION.md](docs/FARMING_CAPTURE_VALIDATION.md).
# Exact rewards and Rift profit

Native `reward.amount` additionally accepts canonical nonnegative Int64 decimal strings with `actual:true`, an event `id` and `awardId`. Exact aggregate strings are exposed alongside safe legacy numeric fields; unsafe numeric totals are `null`. See [Rift Profit accounting and event contracts](docs/RIFT_PROFIT.md) for `diamond_transaction`, `rift_mission`, and `rift_coverage`, their evidence gates, duplicate handling and settlement rules. Production reward/spending/mission hooks remain disabled.
