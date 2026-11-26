> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Unit skills × orange effects: bounded execution chains — Steam 26540892

Read [CURRENT_BUILD.json](../CURRENT_BUILD.json), the [knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md), the [Atlas](ATLAS.md), [unit-skill rules](UNIT_SKILL_RULES.json), [unit-orange compatibility](UNIT_ORANGE_COMPATIBILITY.json), [orange rules](ORANGE_SKILL_RULES.json), [orange matrix](ORANGE_SYNERGY_MATRIX.json), [attack events](ATTACK_EVENT_RULES.json), [status rules](STATUS_RULES.json), and [casting rules](SKILL_CASTING_RULES.json) first. This focused pass composes **previously archived, build-matched** native methods. Codex Cloud did not recheck installed game bytes or observe gameplay. [Execution chains](SKILL_ORANGE_EXECUTION_CHAINS.json) retain exact method pointers and instruction sites for 14 selected candidates; [findings](SKILL_ORANGE_FINDINGS.json) separate five **new conditional conclusions** from nine unresolved or previously established candidates. A legal item pool is neither an equipped roll nor runtime holder eligibility.

| Coverage | Before | After this pass |
|---|---:|---:|
| Catalogued orange effects / bounded effect routes | 98 / 16 | 98 / 16 |
| Defined linked unit-skill groups / bounded group routes | 187 / 9 | 187 / 9 |
| Prior targeted orange / unit-orange relations | 26 / 13 | 26 / 13, history preserved |
| Selected high-impact candidate chains | — | 14 |
| New guarded interaction conclusions | — | 5 |

The new result is **joined execution evidence**, not additional globally verified effects. `ORANGE-REL-22` and `ORANGE-REL-23` remain historical unknown records; the narrower Rapid Fire fired-callback paths below resolve only the named event route. The original matrices are not rewritten.

## Rapid Fire's nested fired event

```mermaid
flowchart LR
  R[Rapid Fire extra-shot coroutine] --> D[TryOnNormalAttackFired]
  D --> W[WeaponSkillSpecialRuntime fired dispatcher]
  W --> A[Automaton Core attempt]
  W --> S{sameVolley false on this call}
  S --> C[Radiant / Streamlight timer attempt]
  S --> G[Rapid Fire self-proc guard rejects recursion]
  C --> T[Timer changes only with holder and reducible-timer guards]
  A --> U[Passive ultimate cast succeeds?]
  U -->|yes| L[Advance 0.5-second lockout]
  R --> P[FireWeaponRapidFireShot after the callback]
```

The coroutine calls `PassiveSkillDispatcher.TryOnNormalAttackFired` at `0x987c8e`, then `HeroUnit.FireWeaponRapidFireShot` at `0x987cb2`. The dispatcher forwards the call at `0x900a54` with `sameVolley=false` (`0x900a3f`). `WeaponSkillSpecialRuntime.TryOnNormalAttackFired` calls Automaton Core at `0x96bfac`. Its later `sameVolley` check at `0x96c7dd` does **not** skip this call's `TryProcStreamlight` (`0x96c807`) or `TryProcRapidFire` (`0x96c815`). `s_inRapidFire` blocks Rapid Fire's own reentry on the nested call; it does not by itself prove that every other handler fires successfully. Earlier validity and muted-action guards must also pass. [Archived native: `native-functions.json#/541`, `#/345`, `#/353`, `#/359`, `#/362`; `skills-synergies/native-offline.json#/methods/6`; `SYN-003`, `SYN-021`, `SYN-025`.]

**CHAIN-01 — Rapid Fire `20000428` + Radiant Combat `20000465`: conditional synergy on this fired route.** If the same eligible holder has both effects, its extra fired callback reaches Radiant's handler. Radiant still needs a `SkillCaster`, a positive uncapped normal-crit-rate getter and an initialized, reducible timer. On the configured one-second route, illustrative crit rate `0.35` removes `0.35 s` from remaining time. This is not a crit roll, proof that a projectile fired, or a successful new cast. The callback precedes the shot method's result, so a failed shot cannot be counted as an extra hit from this evidence. [N/D: `SYN-003`, `SYN-021`, `SYN-030`.]

**CHAIN-02 — Rapid Fire `20000428` + Automaton Core `20000430`: conditional extra cast opportunity.** The nested fired dispatcher reaches `TryProcAutoCore` before the `sameVolley` check. The helper checks its own equipped group, `nextAllowedTime`, busy state and configured proc conditions; only a successful `SkillCaster.TryCastUltimateFromPassive` advances its 0.5-second internal lockout. An eligible attempt at time `10 s` that succeeds sets the next allowed time to `10.5 s`; a failed attempt does not. The extra callback is **not** an assured extra ultimate or a cooldown reset. [N/D: `SYN-021`, `SYN-025`.]

Lightning Chain `20000481` and Charge Overload `20000419` also have later fired-dispatch call sites, but their successful behavior on Rapid Fire's nested context is not established here. Per-target resolved hits, critical-hit callbacks and same-volley restoration are different routes. A fired callback does not manufacture an on-hit status, critical roll or Mana restoration. [N: `ATTACK_EVENT_RULES.json`, `SYN-026`; unresolved `CAND-03`.]

## Unit-skill summon paths

```mermaid
flowchart LR
  K[King Shield 102801] --> Count[Shared summon count getter]
  C[Advanced Summoning 20000514] --> Count
  Count --> Request[Configured SummonNum 3 plus eligible count]
  Request --> Spawn[SpawnCombatSummonAt]
  D[Dragon Mom 101402] --> Spawn
  Spawn --> Setup[SetupSummonUnit: one HP/ATK pool]
  B[Summon Boost 20000485] --> Setup
  F[Summon Frenzy 20000513] --> Setup
  Spawn --> Controller[CombatSummonController.Init]
  F --> Move[50 movement points per eligible copy]
  Move --> Controller
```

**CHAIN-03 — King Shield `1028` skill `102801` + Advanced Summoning `20000514`: conditional synergy.** `SkillGroup_102801.Fire` calls the shared count getter at `0x87f63b`. The getter adds one for each eligible `20000514` equipment occurrence, subject to occupied-carrier rules and no nonnegative GM override. The skill uses configured positive `SummonNum=3`; one eligible copy makes a request of **4**, not a guarantee of four spawned or surviving summons. This extends the established `20000486` + `102801` count relation to a separately enumerated effect; it does not assume all summoning skills call the getter. [N/C/D: `SYN-037`, `SYN-038`, `SYN-042`; `native-offline.json#/methods/87`, `#/methods/63`, `#/methods/40`.]

**CHAIN-04 — King Shield `102801` + Summon Boost `20000485` and Summon Frenzy `20000513`: conditional setup synergy.** The skill calls `SpawnCombatSummonAt` at `0x87f7eb`; that helper calls `SummonerStatResolver.SetupSummonUnit` at `0x5c7804`. The setup pool adds 30 HP/ATK points per eligible copy of either effect to any selected `100402` passive points, then applies **one** factor to initialized summon HP and attack. With one eligible copy of each and no passive points, the illustrative setup factor is `1+(30+30)/100=1.6`, not `1.3×1.3`. It is a spawn-time snapshot, not a second per-hit bonus. [N/D: `SYN-037`, `SYN-039`, `SYN-042`.]

**CHAIN-05 — Dragon Mom `1014` skill `101402` + Summon Frenzy `20000513`: conditional movement synergy.** The traced producer invokes `SpawnCombatSummonAt` for eligible summon `7011` at `0x87cb0b`. That helper calls `CombatSummonController.Init` at `0x5c7842`; the controller reads the global movement getter at `0x5c0067`. One eligible Frenzy copy contributes 50 **movement-speed** points on this controller path, separate from its 30 setup HP/ATK points. The route does not establish attack-speed gain, travel distance or target availability. [N: `SYN-037`, `SYN-041`, `SYN-042`.]

The shared equipment iterator can select occupied friendly hero or turret entries without a summoner-ownership filter. It does not enumerate arbitrary free-roaming summons and cannot establish that every hero, captain, support tower, defense tower or active turret can legally carry each item. King Shield and Dragon Mom are configured heroes; the documented producer chains do not generalize to other unit categories. Controller-specific movement does not automatically apply to the distinct `7013` Ice Pillar route. [N: `SYN-037`, `SYN-041`; category limits in [equipment](EQUIPMENT_SYSTEM.md) and [unit skills](UNIT_SKILLS.md).]

| Unit category | Bounded statement for these chains | Remaining eligibility question |
|---|---|---|
| Heroes | `1028/102801` and `1014/101402` are exact producers; an eligible equipped holder can independently enter the shared getter. | Which other hero skill paths call the same getter or fired dispatcher? |
| Captains | Archangel `300501` has a separate fixed-cooldown guard in the prior Atlas. | No Rapid Fire or summon-gear carrier permission follows from that guard. |
| Defense and support towers | Their configured categories do not establish participation in these hero producer calls. | Which occupied tower types can carry each legal equipment family at runtime? |
| Active turrets | The shared iterator can return a valid occupied turret when it does not return a valid hero for that slot. | Which actual turret equipment groups and spawn paths satisfy the getter? |
| Summons | The cited global iterator does not enumerate arbitrary free-roaming summons as equipment carriers. | Which summon-specific routes inherit owner or global effects after setup? |

## Retained conflicts and unresolved candidates

Time Bard `100601` flat timer subtraction and passive `100602` duration points do not prove an Automaton Core cast loop; Core's success lockout is independent of an ordinary timer reaching zero. Hen Gen `101802` already has verified configured-cost credit on eligible Frost Blessing `20000443` or Infinite Arcana `20000451` waivers, but that does not establish recursive casting. Hen Gen `101801` Lightning conversion plus Thunder Spirit Link `20000457` remains unknown because the effective-character, effective-attack and target-mark routes have not been joined for one hit. Shock `100006` is a prerequisite for Paralyzing Strike `20000418`; the configured roll requests Paralysis but immunity can still prevent application. Molten Core `20000450` removes Freeze `100011` and Chill `100005` before its added hit, a previously verified conflict rather than a new compatibility result. [Prior `SYN-009`, `SYN-019`, `SYN-031`–`SYN-036`, `SYN-043`; `ORANGE-REL-08`–`09`, `-20`–`21`, `-24`.]

Poison producer `100301`, Toxic Mire `20000505` and Hex `20000508` lack a closed application/detonation/retention chain. Burn and Rend damage states can change a target's HP or incoming-damage factor, but an orange on-kill description does not establish lethal ownership or another proc. The archive does not identify “Ascendant Summon” as a numeric orange group in the published 98-effect catalogue, so it is not silently mapped to an existing ID. These missing edges are recorded in `CAND-09` and `CAND-14`, not treated as negative outcomes. No new diagnostic project or live attachment was started.
