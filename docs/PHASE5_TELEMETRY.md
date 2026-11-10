# Phase 5: critical hits, Gold evidence and desktop diagnostics

Integration parent: PR #9, `fix/capture-lifecycle-recovery` at `a21ece28e7d891544bfdb412b733600830f71884`, stacked on PR #8. This is a test build, not a production release. Native production hooks and build protections are unchanged. No game attachment was performed.

## Implemented

- A session-scoped telemetry reducer, integrated with live ingestion, journal batch preflight, replay and incomplete-session recovery. Crit sidecars annotate an existing HP-loss record; Gold partitions annotate an existing accepted award. Neither creates additional damage or income.
- Per-owner critical hit count, known denominator, unknown hit count, rate among known hits, all-hit rate only when covered, and critical-hit HP loss. A missing flag means unavailable, not a measured zero. Existing damage, ownership, kill and proc accounting is unchanged.
- Exact Gold transaction totals and source partitions: Kill Gold, Basic Attack Gold, mining, Demon Tower, other and unknown. Unknown owner and unknown source are separate. Int64 inputs are decimal strings; cumulative totals use arbitrary precision. Global modifiers, kill modifiers, flat BA Gold and multipliers are context, never additional awards.
- Complete Gold totals and minute/hour rates require explicit uninterrupted `gold:all_income` coverage. Source rates additionally require source coverage and no unassigned source amount. Observed partial subtotals remain clearly labeled. Per-hero amounts are verified observed contributions, not complete per-hero production rates.
- A WinForms Diagnostics dashboard with overview/warnings, critical-hit table, Gold source/owner table and raw JSON inspection/export. The standalone application uses its bundled runtime; no browser is required.
- An inert research boundary adapter with one-to-one crit matching and exact terminal Gold callback deduplication. It is disabled by default, does not import Frida or attach, is not loaded by the production collector, and is not a claim of working live Phase 5 coverage.

## Event contracts

All new evidence events require a nonempty `id`, `sessionId`, monotonic `t`, `verified:true` and a nonempty `basis`. These are trusted observer assertions, not cryptographic proof. They must only be emitted after validating the native definitions and build. The existing collector adds strict sequential capture identity. One Meter/journal represents one session; references cannot join across sessions.

| Contract | Identity and meaning | Rejection / unavailable rules |
|---|---|---|
| `damage` additions | `hitId`, `attackId`, `hitRoute` (`normal`, `bonus`, `dot`, `summon`, `skill`), `enemyLifeId`; still one actual HP-loss event | A reused hit ID with a different event fails. Existing recordings need none of these fields. |
| `crit_observation` | Same hit, attack, session, lifetime, route, owner and `hitTime` as the damage; explicit boolean `crit` | Conflicting evidence fails before accounting. Split/ambiguous ownership is unsupported. Out-of-order evidence remains pending until matched. No damage magnitude inference. |
| `gold_attribution` | `awardId` of an exact `reward` with `resource:gold`, `actual:true`; immutable `parts` with exact amounts | Sum must not exceed the accepted amount. Residual is unknown. Pending attribution is never income. Each part requires source evidence; kill/BA require a verified trigger ID. A hero owner requires separate reward-owner evidence. |
| `gold_modifier` | Typed decimal context: `global_gold_percent`, `kill_gold_percent`, `basic_attack_flat`, `reward_multiplier`; scope `global` or `owner` | Does not change currency, establish coverage or predict income. Latest sample is a point observation, not uptime. |
| `telemetry_coverage` | Closed interval `from` through `through`, boolean `available`, metric `gold:all_income` or `gold:<source>` | Gaps, negative intervals, loss, missing transactions or incomplete recording invalidate complete rates. A covered zero is distinct from missing observations. |

The legacy `quality.critKnownHits` and combat tables retain their original semantics for replay compatibility. New correlated coverage is in `telemetry.crit`; Diagnostics uses this field. `knownHitRate` is not an estimate for unknown hits. Critical damage means HP removed by flagged critical hits, not the incremental damage caused by the critical multiplier. Sidecar arrival time cannot extend combat duration. Reward time is commit time; optional `generatedAt` never moves income into an earlier window. Gold does not feed the Diamond transaction ledger or imply any Rift cost.

## Evidence and remaining uncertainty

Installed `GameAssembly.dll` SHA-256: `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`.

Installed metadata SHA-256: `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`.

Both files were read-only hash verified. `research/phase5/symbols.json` records metadata-to-method identities. `native-evidence.json` records 362 instruction bytes checked against the installed DLL. Method names, strings and code paths establish code structure; they do not establish observed activation frequency or complete runtime ownership.

**Code-verified crit path:** `CombatDamagePipeline.Commit` at `0xcd60c0` consumes a PreparedHit. The unboxed critical byte is `+0x58`; target/source are `+0/+8`. Earlier build-matched research establishes this layout. Some projectile routes intentionally pass null source/label and false normal/equipment flags, so those fields cannot independently establish route or owner. The existing debug callback did not provide a crit flag in the successful 51,221-event capture. The new adapter requires an exact verified synchronous frame and existing HP-loss record; nested frames, different threads, reused lifetimes and owner conflicts cannot steal the flag. Bonus, DOT, summon and skill contracts are tested synthetically, but their native provenance remains unverified.

**Code-verified Gold distinction:** equipment effect `普攻金币` parses to enum `0x11`. `AccumulateOnHitFromRolled` accumulates its flat Gold term; `GetEquipOnHitRestore` exposes it and `PushCastleHpBonus` publishes a Castle equipment contribution. `CastleBonus.onHitGoldFlat` is distinct from the hero's `onKillGoldPctPoints`.

`HeroStatSystem.ApplyNormalAttackDamageFromProjectile` contains TWO different Gold paths:

- Call `0x541db8`, return `0x541dbd`: the earlier branch reads the hero kill-percent field (`+0x11c`), takes a Gold reward preview, computes and clamps a request before `BackpackManager.Add("1", ...)`. This is not the flat BA term.
- Call `0x542531`, return `0x542536`: a later normal-restore branch accumulates a Gold term, rounds it and requests item `"1"`. This is the flat Basic Attack Gold candidate path. Its contributor enumeration must be validated before attributing the accepted award to an attacking hero or equipment owner.
- Both paths can divert through `CowStageManager.TryStageCowCombatGold` (`0x6969d0`), so observing the direct Backpack branch alone is incomplete.
- `SimpleEnemy.GrantGoldRewards` also calls Add at `0x57cb0e`. Broadly labeling every Add inside an attack as BA Gold would mix mechanisms.

The adapter classifies these exact return sites only when supplied a verified wrapper-to-terminal occurrence chain. The accepted amount always comes from the terminal, never the preview, modifier or requested value. A trigger identity proves the source context, not reward ownership. No native reward transaction GUID has been established; session-scoped observer occurrence IDs must not be described as game transaction IDs.

**Previously observed terminals:** stackable Gold commits through `AddStackableItem` (`0x729710`), returning the accepted Int64. Deferred Gold flush (`0x7c9e00`) bypasses it, applies inbound transforms and AllowedGain, then writes the Gold dictionary. Pending collections and multiplier outputs are not additional income. Initial deferred batches can contain carry-in; batching does not establish a per-hero partition. Gold mining and Demon Tower paths still need complete terminal coverage and source correlation.

The prior 60-second reward trace replays as 55 positive Gold commits, **157,283,059,888** accepted Gold; the 120-second trace as 258 commits, **297,082,199,440**. The Phase 5 adapter preserves these exact totals, source unknown, without promoting them to complete farming rates. Rounded HUD totals cannot reconcile exact earnings, and no display-match claim is made.

## Proposed next bounded live validation — separate approval required

First integrate the research adapter with a reviewed, build-matched observational host, retaining PR #9's lifecycle, raw/journal durability, PID/module/hash verification, lease and cleanup. The current production capture command does **not** enable Phase 5 and must not be advertised as a Phase 5 test.

1. Prepare one new output directory and a 60-second command with an explicit event/backlog cap. Show the exact command, hook list and expected byte/signature checks for approval. Confirm existing capture/observers are stopped; never stop one automatically or attach a second observer.
2. Observe PreparedHit critical flags and the existing HP-loss terminal with session/thread/attack/lifetime identities. Preserve the HP-loss event as the only damage source. Require sidecar+damage byte-identical delivery to raw and journal. Unsupported routes stay unknown.
3. Observe the two specific normal-attack Gold wrapper sites, the terminal accepted return, the deferred setter path, and the cow staging diversion. Record the synchronous wrapper/terminal chain and contributor context. Count accepted terminals once, exclude pending values, and leave hero ownership unknown unless independently proven.
4. Run unchanged gameplay for 60 seconds, with no automatic equipment, currency, targeting or save changes. Expect exact native booleans on supported crit paths and accepted Int64 Gold values; zero activations are inconclusive if coverage is missing.
5. Abort on hash/signature/module mismatch, observer conflict, identity ambiguity, missing journal delivery, exception or overflow. An interrupted test is incomplete, not successful. Ensure stop/detach/cleanup and no residual observer, then replay the immutable raw and journal files and compare all accounting fields.
6. Report counts and supported route/source intervals separately. Do not enable production publishing until negative/rejected paths, nested hits, deferred carry-in, repeated callbacks, process restart and source/owner attribution have passed. Mining/Demon Tower and state-duration hooks need subsequent, separately approved tests.

See `LOD_STATS_PARITY_PLAN.md` for the independent dashboard roadmap and state-duration contracts.
