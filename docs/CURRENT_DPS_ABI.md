# Current-build core DPS ABI: Steam 26682698

Status: **offline verified contract; live validation pending**. This document does not authorize attachment or enable production capture. The isolated contract is `research/core-dps/native-contract.json`. The normal production collector remains pinned to its previously validated build.

## What changed

The previous Steam 26540892 enemy HP contract was Single. Its `SimpleEnemy.get_CurrentHP` at RVA `0x599800` reads a 32-bit value at `this+0x378`. The current build changes the HP-loss method's input and return types to **System.Double** and introduces compensated HP storage. Replacing addresses while retaining `readFloat()` or `System.Single` method matching cannot produce a compatible collector.

Current file identities:

- GameAssembly.dll SHA-256: `98084d57903ee1980de17aee2d3a09adf1d3d803c58ad686e82882f1e5a38462`.
- global-metadata.dat SHA-256: `7aa186daa067c634920e57d1fcc149af9e1f3a84dc48bb062b65a23585bda032`.
- Metadata version 31, 88-byte type definitions, 36-byte method definitions.

Method addresses were resolved through Assembly-CSharp metadata tokens and the codegen module method pointer table. Types and field offsets were independently resolved from the native MetadataRegistration arrays, not inferred from nearby addresses or old field layouts. The registration contains 56,751 type pointers and 17,351 field-offset type entries; the latter matches the metadata type-definition count. The machine-readable contract records the table RVAs, metadata tokens, field indices and exact 32-byte prefixes.

## HP representation and accounting

| Current SimpleEnemy field | Native type | Offset |
| --- | --- | --- |
| maxHealth | System.Double | 0x300 |
| IsDead backing field | System.Boolean | 0x388 |
| _currentHp | System.Double | 0x390 |
| _healthRemainder | System.Double | 0x398 |
| _spawnSerial | System.Int32 | 0x3b0 |
| _lethalDamageAttacker | HeroUnit reference | 0x598 |

`get_CurrentHP` and `get_PreciseCurrentHP` share RVA `0x5e6d90`. Their body loads the Double at `+0x398`, adds the Double at `+0x390`, and returns it. `set_CurrentHP` at `0x5e7360` writes the main Double and clears the remainder. `AddPreciseHealth` at `0x5b4a40` adds the delta to the remainder, updates the main value, then stores the residual rounding difference back into the remainder. This is compensated storage, not two independent health pools.

`ProcessIncomingDamageHit` at `0x5cf1c0` has this verified managed signature:

`Double (Double rawAmount, Boolean isCritical, Boolean useTint, Color tintColor, Boolean showDamageNumber, Nullable<Vector3> customDamageNumberPos, String hitVariant)`.

It calls `CommitIncomingDamage` at `0x5bb770` from `0x5cfe39`. That method accepts **Double&** amount plus two Booleans. The regular branch calls `CommitHealthDamage` at `0x5bb500`; another branch calls `CommitOtherverseDamage` at `0x5bb970`. The regular commit updates the compensated fields at `0x5bb5dd` and `0x5bb5e9`, and clears both at the depletion path (`0x5bb5fd`, `0x5bb604`). Max-health precision is corroborated by the Double load at `0x5bb803` and Double store at `0x5d7704` in `SetPracticeMaxHp`.

An observer must preserve both HP bit patterns before and after the same target lifetime. Merely reading the main field misses residual changes. Adding the two Doubles first can round away a small change at large HP. Exact represented-state differencing using integer multiples of 2^-1074 avoids that intermediate loss. Nested same-target scope deltas must be subtracted exactly once, with the original pairs retained in the journal. Conversion into the legacy Number damage field must be explicit and checked, with precision loss reported or the session failed closed.

This establishes the representation, not universal damage coverage. An outer HP scope reports the observed net state change; it does not independently prove gross requested damage if nested healing, unusual state resets or alternate Otherverse semantics intervene. Same-lifetime checks, nonfinite/inconsistent-state rejection, zero clamping, nested-scope consistency and an approved live replay test remain necessary. No complete alternate-route claim is made here.

## Death and owner identity

`Die` at `0x5bc810` returns Void and takes one Boolean. Its optional/default-argument attributes are `0x1010`; these do not make it an integer argument. The native prologue consumes the low byte of Windows x64 RDX. After its already-dead guard, the method calls `CombatSkillDamageDebug.get_CurrentAttacker` at `0x5bc8a8`, stores that pointer into the lethal-attacker field at `0x5bc8b4`, and sets IsDead at `0x5bc8c3`.

This supports reading the stored lethal pointer after a verified transition to dead. A null pointer, incompatible class, changed lifetime, mapping error or failed transition remains unknown. It does not support assigning a killer from the most recent hit. It says nothing about Gold ownership.

`HeroUnit.get_CachedHeroId` at `0x567340` is a plain read of String reference `this+0x6a0`. `get_StatOwnerHeroId` at `0x567b10` queries `MirrorTower2010Runtime.GetStatOwnerHeroId` (`0x578800`) and falls back to the cached ID. The Mirror helper performs a runtime dictionary lookup. It includes IL2CPP metadata/class initialization guards and calls other helpers: it is not a pure field load. The observed ID must be labelled **stat-owner mapping**, with the original attacker identity retained if distinctions matter. Static review does not prove a particular summon/proc's historical originating hero.

CurrentAttacker, CurrentElement, IsNormalAttack and IsDirectAttack getter signatures are pinned in the contract. Optional owner-recovery scopes, poison origins, proc listeners, reward callbacks and restoration telemetry are excluded from this core observation proposal. Their absence is unavailable coverage, not zero activity.

## Bounded research scope and remaining proof

Only three entries have `observe:true`: HP loss, enemy Die and enemy OnEnable. All other entries are getter dependencies or verification-only guards. In particular **never call** current-HP setters, AddPreciseHealth or commit methods from the observer. The contract includes their entry guards to bind the documented representation to this exact image.

The native critical Boolean is identifiable in the method signature and prologue, but this minimal contract deliberately leaves critical coverage disabled. No non-crittable classification follows from an absent flag. No production hook is enabled.

Before a separately approved Windows capture: verify the actual attached module and metadata hashes, every runtime signature/type/offset and every guarded prefix before the first interceptor; reject competing observers; use fresh G: paths and a bounded session; preserve immutable raw/journal evidence. On stop, independently confirm restoration of native entry bytes after unload and session lock release. Any mismatch, overflow, open scope, target restart, accounting inconsistency or unconfirmed cleanup must leave an incomplete session and prevent automatic reattachment.

The minimum live acceptance test compares raw and durable journal event counts, immutable session identity, exact represented HP deltas, replay damage/kills, unknown ownership, process continuity and independently verified cleanup. This document contains no claim that those live checks have passed for build 26682698.
