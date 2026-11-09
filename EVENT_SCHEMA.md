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
losses. It **does not yet emit** rewards, recovery, explicit pauses, encounters or
vitals. Their aggregation support is ready for verified future adapters; the UI
shows null/unavailable until evidence is captured.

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
