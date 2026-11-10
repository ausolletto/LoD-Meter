# Live Farming Tracker: evidence and local validation gate

This feature extends the **0.6.1** application; it does not replace its meter,
recording format, replay engine or WinForms shell. **Native reward capture is
unverified and disabled.** No reward interceptors are installed by this change.
The Farming tab is ready for recorded/verified publisher events. Unsupported
resources display **Unavailable**, not zero. Synthetic tests are not game results.

## Investigation completed before implementation

Pinned research source: [integration checkpoint bc353ab](https://github.com/ausolletto/LoD-Meter/tree/bc353ab5900b3c27728287ebe995c67195df009c).
Exact extracted signatures and hashes: `research/reward-evidence.json`. The research
catalog's GameAssembly/metadata hashes match the meter's current catalog. RVAs
below are research references, **not bindings to reuse on a different game build**.

| Observed candidate | Proven parameters / timing | Why it cannot yet emit income |
| --- | --- | --- |
| `SimpleEnemy.GrantGoldRewards()` / `GrantExpRewards()` | No parameters; void. RVAs `0x57c4c0` / `0x57c100`. | Neither exposes an actual awarded amount. Terminal mutation and EXP pool are unresolved. |
| `CoGrantRewardsDeferred()` | Returns IEnumerator. | A death callback or coroutine creation is not award completion. |
| `GrantCowStageKillRewardOnce()` / `GrantGreedyGiftReward()` | No parameters; void. | Candidate reward contexts, not measured terminal income. |
| `ApplyGoldGainBuffToReward(Int64 baseGold) -> Int64` / `GetGoldRewardPreview() -> Int64` | Transform/preview values. | Requested/preview amounts are explicitly excluded. |
| `SpawnOtherverseVictoryDiamondDrops(Int32 diamondCount)` / coroutine equivalent | Drop creation and batch animation. | Spawning a drop is not collecting an award. |
| `OnVictoryDiamondArrived(CoinDrop)` | Native instructions set `edx=1`, then tail-jump to `GrantVictoryDiamondNow(Int32 count)` at `0x5eee80`. | Arrival and grant layers must not both emit. |
| `GrantVictoryDiamondNow(Int32 count) -> void` | At `0x5eef00`, calls unresolved `0x7297e0`; checks returned EAX > 0 before `DiamondGainVisualUtil.NotifyBatchGranted(Int32)`; later tail-calls `0x729e60`. | Input count is not proven awarded count. Terminal signatures, rejected/clamped grants and shared callers need resolution. |
| `DamageNumberManager.ShowDiamondGain(Int64 delta, Vector3 worldPos)` / `NotifyBatchGranted(Int32 count)` | Visual notification methods. | Visuals can batch, suppress, duplicate or delay; never use them as the financial ledger. |

The checkpoint's `HIGH_REASONING_TASKS.md` **HR09** and
`RESEARCH_CHECKPOINT.md` **rift.nonlethal-diamonds** explicitly mark living-boss
Rift diamond rules unverified. Otherverse victory paths do not prove non-lethal
Rift income. Photosynthesis skill `201302` is a separate candidate. No terminal
Treasure Realm award or reliable mode-ID mapping was verified in these files.
Neither caller names, UI labels nor preset names justify source classification.

## Required local runtime validation (before enabling native hooks)

Use a disposable test profile and ordinary gameplay under the user's control.
The meter must never edit the active game save, currency, inventory, targeting,
methods, arguments or return values. No cloud test attaches to the game.

1. Record SHA-256 of GameAssembly.dll and global-metadata.dat. Compare both to the
   discovery catalog before attaching; any mismatch must abort capture. Resolve
   current classes/method signatures, static/instance flags, native addresses,
   return types and field layouts using IL2CPP metadata. Do not enable an offset
   because the name or an old RVA matches.
2. Discover the actual currency/account mutation sink. Resolve signatures and
   caller graphs for the `0x7297e0`/`0x729e60` candidates on this exact build.
   Establish currency IDs, actual accepted amount, success/rejection/clamp behavior,
   whether an argument is requested vs committed, and whether the return is an
   amount or a status. Read Int64 values losslessly: amounts outside Number's exact
   range must fail closed until a tested lossless schema is implemented. Do not
   silently round or count overflowed, negative or requested values.
3. Separately resolve Gold and EXP terminal commits. Identify whether EXP is
   account, hero or another pool; select the intended earned account EXP and do not
   sum the same grant again when it is distributed to heroes or UI counters.
4. Collect read-only diagnostic traces for terminal commits and contextual callers:
   unique transaction/occurrence ID, resource, requested/accepted values and success,
   monotonic entry/exit time, thread, caller, stable enemy/drop lifetime, encounter
   ID, actual mode/boss ID and victory flag. Pick **one** proven terminal sink per
   resource. If observing wrappers and nested sinks, propagate one award identity
   and emit once after success. A unique event ID alone does not dedup two layers
   that emitted two fresh IDs for the same transaction.
5. Validate a normal combat award, each verified Rift mode/boss, Treasure Realm,
   and at least one other reward source. Preserve deferred drop provenance across
   frames and pooling, or retain `unknown`. Ending/changing an encounter does not
   transfer its pending drops to the new one. Do not map “Otherverse” to “Rift”
   without proving actual mode IDs.
6. For the living-boss Rift question, follow HR09: same boss and duration, minimal
   vs normal damage, before/after victory, Photosynthesis on/off and one/two copies.
   Observe committed award reasons, HP, attack/time triggers and termination. Stop
   before a kill when checking non-lethal claims. These are manual test scenarios,
   not automated commands performed by this PR.
7. Verify that spending, purchases, inventory loads, save restores, previews,
   failed grants, zero-result requests and visual tips do not emit income. Compare
   terminal grant sums with game reports/controlled balances only as reconciliation;
   **never derive earned income from balance/inventory deltas**. Test repeated and
   nested callbacks, multiple currencies per transaction and batched amounts.
8. Verify a real pause source and emit ordered `pause` events. An idle enemy, quiet
   event stream, menu name or wall-clock gap is not a pause signal. Validate resume,
   queued awards while paused, encounter transitions, game detach/restart and
   new recording IDs. Current capture heartbeats advance rates without combat;
   when telemetry stops, rates freeze at the last recorded observation.
9. Retain a short recording plus session manifest (build and agent hashes), compare
   live Farming rows to replay of those exact bytes, and run the synthetic suite.
   Only then add optional, signature-checked, read-only terminal interceptors under
   the existing host's mandatory build check. A missing binding must disable only
   that resource and emit `reward_<resource>:false`, not manufacture a zero.

No user-facing “enable unverified hooks” switch or hash bypass is provided.

## Pipeline contract and timing policy

Existing `reward {resource, amount}` records retain their actual-award meaning and
legacy accounting, including older records without transaction IDs. New publishers
must emit unique event `id`, `actual:true` and stable per-resource `awardId` once
per committed transaction. Retries and wrapper copies with the same resource and
award ID are ignored before modifying totals/time. A multi-currency transaction
may reuse an award ID across resources. Older records without IDs cannot be
retroactively deduplicated; no historical bytes are rewritten.

Optional `rewardSource`: `combat`, `rift_boss`, `treasure_realm`, `other`, `unknown`.
A category is used only with `sourceVerified:true`, a nonempty `sourceBasis`, and
transaction evidence (`id`, `awardId`, `actual:true`). Otherwise it stays unknown,
including when an encounter's name looks like Rift. Optional `encounterId` groups
awards; without explicit provenance the currently observed encounter is descriptive
context only, never evidence for a source category. Delayed awards after encounter
end with no explicit provenance remain unassociated. Encounters never reset totals.

The host stamps **new reward records only** with their capture filename as
`sessionId` when the publisher does not supply one. A different reward session ID
in the same meter is rejected before accounting/journaling. Desktop capture already
starts an isolated viewer and a new Meter per recording. Restart the recording
instead of joining game restarts or reset clocks into one financial session.
Historical session files remain independently replayable.

The Farming snapshot reuses existing reward totals. It adds per-resource supported
state, session totals/rates, trailing 60/300 **active seconds**, observed-window
sums, source rows and hourly projections for session/1m/5m bases. Windows are
half-open `(end-window, end]`; startup uses the observed fraction, not an assumed
full minute. Recorded explicit pauses are excluded from both elapsed denominators
and window age. Without pause telemetry, rates use elapsed capture time and no
pause is guessed. Buffer-delayed rewards are placed by their event timestamp,
not arrival time. Capture heartbeats provide monotonic endpoints; replay uses only
recorded time, never Date.now or time spent in the replay UI.

A `capability` named `reward_gold`, `reward_diamonds` or `reward_exp` may establish
supported zero from its timestamp. Otherwise a genuine reward establishes support
under the historical event contract. A late capability starts that resource's
observation denominator at its timestamp. A disabled capability shows unavailable
while retaining recorded totals internally. Drops or interrupted coverage mark
observed income incomplete and suppress all hourly projections. Projections are
linear extrapolations, not promises of future rewards. No automatic disk pruning
or recording migration occurs.

`npm test` covers these rules. Windows packaging self-tests replay an explicitly
synthetic award through the actual desktop binding, verify unsupported currencies,
projections and compact mode; they do not claim game capture validation.

## Terminal research follow-up

See [terminal reward research](REWARD_TERMINAL_RESEARCH.md) for pinned caller
excerpts, the newly identified key-`"1"` Gold contexts sharing `0x7297e0` with the
key-`"2"` diamond path, archive coverage limits, the minimal telemetry plan and an
optional metadata-only Windows inspection tool. Terminal bodies/actual amounts
remain unresolved, so no resource capability or native reward hook is enabled.
