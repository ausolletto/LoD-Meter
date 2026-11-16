# Live DPS compatibility: Steam build 26682698

The existing WinForms meter, durable journals, replay, combat analysis and owned
collector lifecycle are the application baseline. The current game update is
**not yet a commissioned live-capture build**. A successful knowledgebase refresh,
compilation, offline preflight or synthetic test is not live capture validation.
No game attachment is part of this change.

## Immediate blocker

`runtime-catalog.json` still pins the previously validated build:

| File | Shipped capture SHA-256 | Installed update SHA-256 |
| --- | --- | --- |
| GameAssembly.dll | `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069` | `98084d57903ee1980de17aee2d3a09adf1d3d803c58ad686e82882f1e5a38462` |
| global-metadata.dat | `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d` | `7aa186daa067c634920e57d1fcc149af9e1f3a84dc48bb062b65a23585bda032` |

`capture.mjs` and `target-guard.mjs::verifyBuild` correctly reject this mismatch
before attaching. Do not replace these hashes merely because extraction succeeds.
The capture contract includes native behavior, argument layouts and attribution
assumptions that configuration extraction does not validate.

Read-only metadata-token-to-method-pointer extraction provides these current
symbol identities. These are investigation starting points, not approved hook
addresses or proven ABI/behavior equivalence:

| Method | Previous RVA | Current RVA |
| --- | --- | --- |
| SimpleEnemy.ProcessIncomingDamageHit | `0x583950` | `0x5cf1c0` |
| SimpleEnemy.Die | `0x573340` | `0x5bc810` |
| CombatDamagePipeline.Commit | `0xcd60c0` | `0xe65700` |
| HeroUnit.get_CachedHeroId | `0x5277b0` | `0x567340` |
| HeroUnit.get_StatOwnerHeroId | `0x527e80` | `0x567b10` |
| CombatSkillDamageDebug.get_CurrentAttacker | `0xce3fd0` | `0x505670` |
| CombatSkillDamageDebug.LogIncomingHit | `0xce3cd0` | `0x505320` |

The current knowledgebase branch contains a separate, narrow mechanics review.
It does not establish full capture coverage or automatically authorize its native
findings for production observation. A metadata type index is build-local;
differing indices alone do not prove a changed managed type or ABI.

## Minimal port checklist

1. **Revalidate core HP-loss and death observation.** In `live-agent.js`, resolve
   and independently check the exact signatures, return types, static/instance
   status, native argument locations and code bytes for HP loss, `Die`, enemy and
   hero `OnEnable`, current attacker/element/attack-kind getters and hero identity
   getters. Verify `SimpleEnemy._currentHp`, `_spawnSerial`, `_lethalDamageAttacker`
   and `<IsDead>k__BackingField` types and layouts. Preserve exclusive HP loss
   (subtract nested same-target loss), lifetime identity and null/conflicting
   ownership. Establish when lethal ownership is set and remains readable.
2. **Revalidate source scopes, or leave them explicitly unavailable.**
   `attribution-hooks.js` relies on captain owner fields, turret damage, elemental
   debuff damage, summon and lightning-chain owner arguments. `live-agent.js`
   also has direct-weapon scopes and proc scopes whose argument indices assume
   the old ABI. Method-name lookup alone is not evidence that those owner
   arguments retain their meanings. Unknown source attribution must preserve
   total observed damage and must not fabricate hero or kill credit.
3. **Replace no fixed poison sites without native proof.**
   `attribution-hooks.js::installPoisonCreditHooks` has an old instruction site at
   `0x69bca1`, caller returns `0xa104c0`/`0xa105ab`, stack offsets 128/112 and
   additional register/byte guards. `installMechanicProvenance` also relies on
   List/array element layout, weak references, BuffRuntime fields and poison
   contribution records. These sites cannot be ported with an RVA delta. Keep
   that optional allocation unavailable until its current instructions and
   exact reconciliation are revalidated; retain HP damage in unknown buckets.
4. **Bound optional recovery/defense scope.** `recovery-hooks.js` assumes the
   32-byte `CastleRestoreSource` value type, object-header adjustment and owner
   ActorKey format; it reads terminal Castle HP/MP deltas. `defense-agent.js`
   checks a 48-byte CastleBonus and calls the native mitigation helper. Review
   current field types/layouts and getter purity before enabling these on a new
   build, or explicitly omit them in a minimal DPS-only research contract.
5. **Give the production collector a real native restoration contract before
   commissioning it.** `capture-lifecycle.mjs` already supports
   `adapters.verifyRestored`, but production `capture.mjs` does not supply it.
   Its `cleanupConfirmed` currently proves acknowledged stop/unload/detach and
   other cleanup steps, not an independent comparison of restored native bytes.
   The isolated research host demonstrates the stronger guard pattern. For any
   new build, verify all guarded bytes before installing the first interceptor,
   then independently compare them after observation-script unload. Do not
   inspect bytes for the first time after this collector has patched them.
6. **Exercise failures and preserve the existing contract.** Add tests for
   current-build mismatch, ambiguous/missing methods, field/ABI mismatch,
   incompatible optional scopes, partial installation, stop failures, restoration
   mismatch and quarantine. `live-agent.js::stop` currently drains and detaches
   in one sequence; a thrown drain/detach prevents later explicit detach
   attempts until script unload. Verify every cleanup step is attempted and
   uncertain restoration blocks reuse of the same game process.

Core prerequisites must fail closed before observation. Optional unavailable
capabilities must be disclosed individually and must not appear as verified zero.
New build records should coexist with old pinned records so historical replay
and previous evidence remain reproducible. Research crit/Gold/Rift hooks remain
disabled; a minimal core DPS port does not depend on expanding economy research.

## Reliability already present, with limits

- `capture-lifecycle.mjs`: bounded startup, agent-error propagation, delivery
  backlog checks, owned stop, cleanup stages, target monitoring and raw/journal
  byte comparison. Failed or undelivered captures cannot be complete.
- `journal.mjs`: validated batches before durable write/accounting, explicit
  session identity, exclusive writer leases, strict complete-record scanning
  and recovery to a new file. Journals are not silently repaired in place.
- `target-guard.mjs`: executable/module path and PID/start identity checks,
  old-build SHA-256 pins, cooperative observer port, process inventory and
  durable prior-cleanup quarantine. The guard explicitly cannot identify every
  noncooperating injector. A changed file or restarted game ends capture.
- `storage-guard.mjs`: G: storage routing/budgets and bounded evidence retention.
  Native-helper temporary use is sampled, not an operating-system disk quota.
- `Desktop/PortableRuntime.cs`: the standalone application owns its collector,
  saves stop requests and reports incomplete/failed sessions. It does not need
  a browser. Its readiness label must not imply native compatibility merely
  because the application itself has launched.

The production crit field currently depends on `LogIncomingHit` reaching the
enclosing HP scope. Missing flags remain unknown. The separately disabled
terminal-provenance research is not implicitly included in the Beta collector.
Crit rate among known hits must remain distinct from full coverage.

## Acceptance before a separately approved live test

1. Build-matched static contract review for every enabled core hook and native
   call; exact on-disk hashes, code guards and field/ABI evidence recorded.
2. Node 22/24, lifecycle/journal/attribution/crit/dedup/session-isolation tests,
   diagnostics and Windows standalone package self-test pass. Historical replay
   totals remain unchanged, using original recordings read-only.
3. Preparation reports actual running process/module identity, free space,
   capture/observer conflicts, reserved ports, current supported build and
   cleanup quarantine without loading Frida or attaching.
4. Present a fresh, bounded 60-second command and receive separate approval.
   The approved run must revalidate everything before installing hooks.
5. Require completed status, no lost/undelivered events, verified native
   restoration, byte-identical raw/journal data and identical replay accounting.
   Review nested hits, observed lethal-pointer owners and unsupported routes.
   A mismatch is an incomplete result requiring investigation, never an
   automatic retry or weakened guard.

The isolated build-26682698 core contract and independent restoration checks are
now prepared in `research/core-dps`. See `CURRENT_DPS_ABI.md` for the confirmed
Single-to-compensated-Double change and `CORE_DPS_RESEARCH.md` for the bounded
test. Production remains pinned to the historical build. The next validation
step is a separately approved core research capture and replay/restoration review;
offline preparation does not establish reliable current-build live coverage.
