# Skill and gear synergies

Build: GameAssembly.dll `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`. Addresses below are RVAs. Native/configuration evidence, **no new live DPS trials or performance ranking**. Reused the checkpoint and existing extraction; only missing bounded native helpers were decoded offline.

Mapped **71 unit definitions**, **195 skill-group entries** and **98 equipment-linked effects**. Maximum configured skill rows and all star upgrade operations are retained. Exact runtime activation and maximum-level reachability remain explicit unknowns where not traced.

## Highest-value tests

| Combination | Evidence | Why prioritize | Main limitation |
|---|---|---|---|
| COMBO-01: Shared Rend + Paralysis vulnerability | Confirmed | Can amplify contributions from many attackers through a common target. | Same enemy retains Rend and Paralysis; eligible incoming path. |
| COMBO-02: Same-row Command Aura + Radiant Combat on Time Bard or another active hero | Confirmed | Combines attack/crit support with deterministic timer removal; Time Bard then affects eligible hero timers. | Aura source and recipient in contentType-0 row within 0.6 Y. Recipient has Radiant and a reducible active skill. |
| COMBO-03: Radiant Combat on Captains 3001–3004 | Confirmed | Extends cooldown equipment utility to Captain attacks without assuming Time Bard reaches them. | Captain bridge/caster present; eligible normal attacks; exclude Archangel ultimate. |
| COMBO-04: Hen Gen + Command Aura + Radiant Combat | Inferred | Retains a route for overcap crit value after ordinary critical probability saturates. | Hen Gen passive active; correct row for Aura; Radiant carrier has reducible cooldown. |
| COMBO-05: Hen Gen conversion + Thunder Spirit Link + Shock/Paralysis | Inferred | Candidate shared elemental amplification for many formation members. | Effective Lightning damage, marked enemy and Shock before Strike. |
| COMBO-06: Summon producers + global summon gear + Archangel flags | Inferred | Global count/HP/damage/lifetime support can serve several summoners at once. | Summon producers and global carriers active; flag coverage verified. |
| COMBO-07: Burn pressure + Poison accumulation/detonation | Inferred | Candidate complementary target-HP bases, with possible cap/retention interactions. | Target HP and talents controlled; detonation behavior isolated. |
| COMBO-08: Swordsong + Moonlit Reverie + Purifying Light | Inferred | Rend upkeep serves the formation; holder-side extra resolution needs verification. | Sufficient effective Rend cap; legal carriers and correct element. |
| COMBO-09: Freeze preservation versus consuming fire/ice effects | Unverified | Avoid sacrificing team control and Freeze-dependent damage for one consumer hit. | Measure Chill/Freeze separately and order attackers. |
| COMBO-10: Rapid Fire + Radiant Combat | Inferred | Potential additional timer reductions; no recursive Rapid Fire assumed. | Each delayed shot produces eligible Streamlight callback. |
| COMBO-11: Avoid attack-speed investment on Triple Hammer Frenzy | Confirmed | Prevents wasting stat budget and row speed support on blocked contributions. | Ordinary attack interval path and equipped blocking group. |
| COMBO-12: Automaton Core + multi-projectile resource engine | Unverified | Use as a falsification test for exaggerated auto-cast and mana-loop claims. | Successful passive cast and distinct resource context required. |
| COMBO-13: Hen Gen + mana-waived active casts + Radiant Combat | Inferred | Waived configured costs still build the shared passive ramp while preserving Castle mana; higher crit can increase Radiant timer removal. | Eligible Hen Gen passive; waiver-enabled casts reach ConsumeMpAndStartCd; Radiant holder has reducible cooldown. |
| COMBO-14: Time Bard beside two high-value active heroes | Inferred | Concentrates additive cooldown-duration support on two chosen allies; active Bard support remains a separate timer operation. | Selected best Bard and two other occupied type-0 heroes share the three-slot row. |
| COMBO-15: Shared summon carriers + 100402 passive + multiple producers | Inferred | Several summon producers can reuse global count, HP/ATK, lifetime and movement support carried by other field units. | Eligible carriers present at spawn; actual producer consumes getters; active 100402 source; optional spatial flag coverage. |

## Newly resolved priority interactions

- **Hen Gen:** one highest-level owner, per-wave/replacement reset, and discrete credited-mana steps (SYN-031/032). Waived configured costs from the inspected cast branch still build the ramp; Infinite Arcane and eligible Frost Blessing can supply this interaction (SYN-033/043).
- **Time Bard passive:** one best source buffs at most the other two occupied heroes in its three-slot row. No self-buff, no Captain coverage, no additive duplicate sources; its 10/15/20 points join ordinary cooldown-duration reduction (SYN-035/036).
- **Shared summons:** field-slot carriers need not be the producer. Summon gear and the highest 100402 passive add into one spawn HP/ATK pool: configured level-3 passive plus one 30-point item gives **1.75**, not 1.45 × 1.3. Count, positive-base lifetime and movement bonuses have distinct consumers (SYN-037–042).

See SYNERGY_MATRIX.json findings SYN-031–043 for exact IDs, source pointers, native functions, requirements and conflicts. These are native rules, not measured DPS rankings.

## Verified decisions

- **Rend 100008 + Paralysis 100013:** incoming dispatcher `0x8fe590` applies both sequentially. Below full Rend cap, the conditional intermediate factor is 1.3 × 1.3 = **1.69**. This is not a final-DPS estimate (SYN-001).
- **Command Aura 20000441:** `0x957c50` requires source/recipient hero slots (type 0) and |ΔY| ≤ 0.6. Both bonus helpers use the current 750-permille parameter: **75 attack points and 75 crit points per eligible equipped copy**. It does not cover all 17 units (SYN-002).
- **Radiant Combat 20000465:** `0x972d60` subtracts uncapped normal-crit ratio × 1 second per eligible callback. It is deterministic; equipment attribute descriptions claiming a chance are stale relative to this code. Duplicate copies are not multiplied in this helper (SYN-003).
- **Captains:** pending attack `0xa07530` calls the fired dispatcher at `0xa07815`; cooldown setter `0xb54970` routes IDs **3001–3004**. Radiant has a supported native route for them. **Archangel 3005 / skill 300501 is excluded by the fixed guard at `0x5bde60`** (SYN-004/005).
- **Time Bard 1006 / active 100601:** handler `0x88f5e0` and recipient loop `0x88f8a0` restrict reduction to occupied type-0 hero slots. **Captains are excluded**, despite shared-helper support. Configured level 3 removes 6 seconds; base CD is 45 seconds, not the wiki's 30 (SYN-006).
- **Command Aura + Hen Gen 1018:** the Hen Gen crit helper `0x87e7b0` caps its own contribution at 100 points. `0x54e9c0` adds Hen Gen and Aura separately without an upper clamp. Ordinary crit saturation may reduce Aura's marginal crit value, but its attack points and Radiant overcap benefit remain. Calling the entire pairing ineffective is unsupported (SYN-007/008).
- **Thunder Spirit Link 20000457:** mark setter `0x969570` stores one target ratio; multiplier getter `0x95ae70` returns 1.35 for an eligible Lightning path. Duplicate carriers do not sum ratios in that setter (SYN-010).
- **Summon gear:** `0x95cc10` adds 30 points per eligible Summon Boost 20000485 or Summon Frenzy 20000513 copy. `0x95d030` adds one second per Advanced Summoning 20000514 copy. Archangel flags use a separate spatial multiplier at `0x8705f0`. Effective count, replacement and uptime still require trials (SYN-012–015).
- **Avoid wasted speed:** Triple Hammer Frenzy 20000510 activates the positive-speed blocking flag at `0x954360`. Limit Break 20000504 removes the cap in `0x95b3f0`; it does not prove unlimited realized attack rate (SYN-023/024).

## Source and integration contract

Exact row JSON pointers, raw configuration parameters, source hashes, native ranges, activation requirements, conflicts and resolving tests are in the JSON files. `native-offline.json` contains this session's new bounded disassembly; `native-validation.json` verifies bytes against the matching on-disk binary. Existing native evidence remains in `research/native-functions.json`. Archived English localization supplies labels only.

The optimizer must join **(table, numerical ID)**, check build hashes, intersect carrier candidates with the equipment-legality session, and keep unverified interactions out of numerical ranking. Main/substat pools are mapped to equipment records; hero stat benefits are conditional candidates unless a specific native finding establishes the consumer. No universal recursive-trigger assumption is permitted.

All outputs are under `research/skills-synergies/`. No save/capture/shared-source edits were made. Publication uses a separate research branch preserving the existing repository tree.
