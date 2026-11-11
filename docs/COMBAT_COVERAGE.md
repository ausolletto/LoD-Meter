# Combat coverage and kill ownership

This extends Combat Analysis V1 (PR #16). It is a reporting change, plus a disabled offline correlation prototype. Damage, DPS, kill totals, reward accounting and production/native observation callbacks are unchanged. The existing G: offline startup fix is retained.

## What the application now shows

- Separate counts for physical HP-loss events and per-hero allocated hit contributions.
- Known-hit critical rate, verified flag coverage, unknown hits and verified N/A count. No N/A contract is established yet: zero verified N/A is not proof that every attack can crit.
- Recorded route contexts: normal, bonus, skill, summon, DOT, proc and unknown. Direct damage alone does not identify a skill or bonus route. Zero classified bonus/skill events does not prove those attacks were absent.
- Missing-evidence reasons by route and per-hero damage source.
- Native kill-owner coverage, unknown-death lifetime context and explicit omissions when bounded context/history storage evicts evidence.
- Existing last-killer, likely-preset, chronological histories, save reference, Damage, Kills, Diagnostics, Farming and Rift views remain available.

A recorded synchronous scope identifies context, not necessarily the complete semantic origin of a damage effect. It never proves a critical flag, lethal hit or Gold owner. A critical flag on a route called `unknown` is possible when exact HP-terminal evidence exists but the attack's origin remains unidentified.

## Phase 5.2 result: exact before/after

The 46,750-event reference remains completed, with byte-identical raw/journal evidence and deterministic replay. Last recorded killer remains **Dragon Mom (1014)**. The preserved closed-game reference identifies **likely Preset 8**; historical equipment remains unconfirmed. The current live save had an active journal during this task, so it was not imported.

| Measurement | PR #16 | This change |
|---|---:|---:|
| Recorded kills | 1,681 | 1,681 |
| Confirmed kill owners | 1,561 | 1,561 |
| Unknown kill owners | 120 | 120 |
| Recovered kill owners | 0 | 0 |
| Verified crit flags | 5,739 | 5,739 |
| Verified critical | 5,659 | 5,659 |
| Verified noncritical | 80 | 80 |
| Verified N/A | not exposed | 0; coverage unavailable |
| Unknown hero hit contributions | 11,106 | 11,106 |
| Physical HP-loss events | not separately exposed | 16,838 |
| Unknown physical HP-loss events | not separately exposed | 11,099 |

There are 16,845 hero/mechanic/unassigned contributions because three poison HP events are partitioned. The seven extra contributions are not additional physical hits. All 17 previous historical accounting fields and every non-combat snapshot field in recent recordings remain identical.

Known-hit crit rate is **98.6060%**. Physical-hit flag coverage is only **34.0836%**. Confirmed kill-owner coverage is **92.8614%**. Neither rate establishes complete gameplay coverage.

| Recorded route context | Physical hits | Verified flags | Critical | Noncritical | Unknown | Verified N/A |
|---|---:|---:|---:|---:|---:|---:|
| Normal | 6,434 | 5,739 | 5,659 | 80 | 695 | 0 |
| Proc | 6,232 | 0 | 0 | 0 | 6,232 | 0 |
| DOT | 118 | 0 | 0 | 0 | 118 | 0 |
| Summon | 447 | 0 | 0 | 0 | 447 | 0 |
| Unknown | 3,607 | 0 | 0 | 0 | 3,607 | 0 |
| Bonus | 0 classified | 0 | 0 | 0 | 0 | 0 |
| Skill | 0 classified | 0 | 0 | 0 | 0 | 0 |

## Confirmed gaps and native findings

The installed files were decoded from disk, without Frida or native execution. Compact instruction evidence and metadata parameter definitions are in `research/combat-coverage/native-evidence.json`.

- GameAssembly SHA-256: `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`.
- Metadata SHA-256: `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`.
- `CombatDamagePipeline.Commit`, RVA `0xcd60c0`, reads PreparedHit byte `+0x58` at `0xcd633a`, passes it as `r8d`, and calls `SimpleEnemy.TakeDamageAndGetActual` at `0xcd6344`.
- The existing research adapter accepts only normal caller return `0x54174e`, a single HP entry, matching target/owner and unsplit damage. That rule is preserved.
- **1,293 unknown physical hits** have multiple HP entries in a Commit scope. An outer PreparedHit flag cannot be assigned to every nested proc, summon or target. This includes 694 normal-context hits.
- **543 unknown physical hits** have single-entry unsupported Commit callers: 229 at return `0xcd7963` inside `CombatDamagePipeline.ResolveFireSkillHit`, and 314 at `0x867663` inside `SkillUltimateImpactDamage.ApplyUltimateHitDamage`. These are skill caller contexts, not proof of each recorded hit's target/owner correlation. Unsupported records copy the HP owner/lifetime; they do not preserve the independently read PreparedHit target/owner. They cannot be promoted retroactively.
- **9,260** have no correlated flag; **3** are split/mechanic events without an individual flag. No crit is inferred from damage size or a legacy boolean.
- `ElementDebuffDamageRuntime` calls the HP terminal with a false crit argument at `0xa1038c`. This is not sufficient to prove a whole DOT formula cannot inherit critical damage or to correlate every nested recorded hit. DOTs stay unknown, not N/A.
- Summon `ApplyHit` forwards a flag at `0x5d052a`; the existing recording does not serialize it per HP scope. Summons stay unknown.
- Metadata verifies `SimpleEnemy.ProcessIncomingDamageHit` RVA `0x583950`, parameters `(rawAmount, isCritical, useTint, tintColor, showDamageNumber, customDamageNumberPos, hitVariant)`.
- `SimpleEnemy.Die`, RVA `0x573340`, reads `CombatSkillDamageDebug.CurrentAttacker` at `0x5733d8` and writes `_lethalDamageAttacker` at offset `0x558` at `0x5733e4`. The observer maps that HeroUnit field to an ID after Die returns. It does not serialize pointer presence, mapping failure or the exact lethal HP scope.

All **120** unknown deaths therefore share the confirmed observation gap `lethal-attacker-unresolved`. The underlying runtime cause cannot be separated into null pointer, failed ID mapping or conflicting/lost source context from old records. Their same-lifetime context contains no resolved attacker in 68 cases, one in 26, and multiple in 26. Even one contextual attacker does not independently prove lethal ownership. No ownership is recovered by time, event adjacency, damage magnitude or reward behavior.

## Minimal next research observation — separate approval required

No new hook is installed or enabled. The next useful change would extend the already-existing HP and Die callbacks, rather than add a second observer:

1. Record the direct `isCritical` HP-entry parameter (`args[2]`, Windows x64 ABI after the instance and float argument), a unique HP scope ID, thread ID, nesting parent, target lifetime and independently resolved source/owner. Keep before/after HP and exclusive loss, and annotate the existing damage event instead of generating another damage event.
2. Record the Die entry/exit scope, native lethal-pointer presence, class/mapping outcome, and exact enclosing HP scope where proven. Preserve conflicts and missing fields. Do not assign an owner merely because a death was inside a nearby callback.
3. For PreparedHit expansion, persist target/owner separately from HP target/owner. Require verified call path, scope and lifetime matching; fail closed on nested ambiguity, mismatch, interrupted scope or backlog loss.
4. Do not call a false terminal flag N/A. A non-crittable contract needs separate native formula proof.

`research/combat-coverage/terminal-correlation.mjs` implements a bounded, disabled-by-default **offline prototype**, exercised with nested, duplicate, rejected, zero-loss, interrupted and foreign-session fixtures. It has no Frida import or attachment API, is not imported by either collector and is not packaged as an active observer. Its synthetic output is not evidence about the existing recording.

A future separately approved 60-second test must retain Phase 4 lifecycle/hash/restoration guards, fresh G: session paths, stopped capture/conflict checks, finite event/backlog/storage limits, complete cleanup and byte-identical raw/journal plus replay checks. The prototype is not an executable live test command; native callback serialization must be reviewed and approved before attachment. Expected success is increased exact per-hit flags with identical total damage, and explicit native reasons for unknown deaths. Any uncorrelated flag, ownership conflict, count drift, loss or unconfirmed cleanup is a failed validation.

## Validation and privacy

Local Node 22: 321 application tests; diagnostics: 54 tests. Windows standalone package self-tests include replay, startup, lifecycle cleanup, new coverage/source tables and existing reports. Actual screenshots are rendered from the WinForms form, not browser mockups. Private capture images and save references remain on G: and are excluded from Git and distributable ZIPs.

Private read-only regressions cover 51,221; 45,431; 72,330; 74,016; 46,750 and recovered 21,588 events, with deterministic replay and preserved hashes. Both historical captures total 2,600,347 events and match the installed 0.6.1 accounting baseline. Incomplete recordings remain incomplete.

CI results and artifact links are recorded in the stacked pull request. No game attachment, gameplay test, merge or release is part of this task.

## Per-hero reference coverage

These are allocated hero hit contributions, not a sum of distinct physical hits. Every N/A count is zero/unavailable. Unknown counts by route use recorded context only.

| Hero / ID | Hits | Known | Critical | Noncritical | Unknown | Unknown by recorded route |
|---|---:|---:|---:|---:|---:|---|
| Annih Beam / 6003 | 3238 | 1137 | 1110 | 27 | 2101 | dot: 33; normal: 114; proc: 1942; unknown: 12 |
| Drum Cats / 1007 | 414 | 194 | 194 | 0 | 220 | dot: 56; normal: 47; unknown: 8; proc: 109 |
| Dragon Mom / 1014 | 2320 | 977 | 977 | 0 | 1343 | dot: 25; normal: 86; proc: 964; unknown: 260; summon: 8 |
| Zeus / 3003 | 1081 | 578 | 556 | 22 | 503 | unknown: 102; normal: 60; proc: 340; dot: 1 |
| Zap Dancer / 1016 | 1620 | 690 | 690 | 0 | 930 | normal: 55; proc: 412; summon: 439; unknown: 24 |
| Mirror / 2010 | 1297 | 196 | 187 | 9 | 1101 | normal: 55; proc: 964; unknown: 82 |
| Thorn / 2006 | 1504 | 976 | 959 | 17 | 528 | normal: 44; proc: 435; unknown: 45; dot: 4 |
| Ice Angel / 1011 | 2782 | 367 | 366 | 1 | 2415 | normal: 101; unknown: 2072; proc: 242 |
| Arc / 2003 | 566 | 166 | 162 | 4 | 400 | normal: 42; unknown: 85; proc: 272; dot: 1 |
| Hen Gen / 1018 | 417 | 54 | 54 | 0 | 363 | normal: 15; proc: 344; unknown: 3; dot: 1 |
| Unknown attribution / unattributed | 700 | 0 | 0 | 0 | 700 | unknown: 697; dot: 3 |
| Time Bard / 1006 | 114 | 62 | 62 | 0 | 52 | normal: 19; unknown: 2; proc: 30; dot: 1 |
| Skybreaker / 1019 | 315 | 55 | 55 | 0 | 260 | normal: 17; unknown: 207; proc: 36 |
| Ice Spike Gun / 6004 | 182 | 101 | 101 | 0 | 81 | normal: 27; proc: 54 |
| Red Rose / 1024 | 234 | 149 | 149 | 0 | 85 | normal: 9; proc: 69; unknown: 7 |
| Zap Ranger / 1017 | 61 | 37 | 37 | 0 | 24 | normal: 4; proc: 19; unknown: 1 |
| Vitality Gem / 4008 | 0 | 0 | 0 | 0 | 0 |  |
| Thunder Gem / 4012 | 0 | 0 | 0 | 0 | 0 |  |
