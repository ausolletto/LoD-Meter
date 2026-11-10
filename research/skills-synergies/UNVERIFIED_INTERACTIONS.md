# Unverified interactions and next experiments

This is an explicit research frontier, not a claim that every skill's native behavior is solved. All 71 nonblank configured units and 98 equipment-linked effect groups are cataloged. Most per-skill dispatch rules remain unverified. No live experiments were run by this session.

## Priority queue

### SYN-008 — Inferred

Command Aura may be redundant for ordinary critical-hit probability once Hen Gen supplies enough crit, but remains a candidate for attack scaling and Radiant Combat timer reduction. The blanket claim that the pairing is ineffective is unsupported.

IDs: `{"heroIds":[1018,1006],"skillGroups":[101802,100601],"otherSkillGroups":[20000441,20000465]}`. Native references: `WeaponSkillSpecialRuntime.GetCommandAuraAttackPercentPointsBonus 0x957bd0`, `WeaponSkillSpecialRuntime.GetCommandAuraCritRatePercentPointsBonus 0x957fe0`, `HeroStatSystem.GetUncappedNormalAttackCritRate01 0x54e9c0`, `WeaponSkillSpecialRuntime.TryProcStreamlight 0x972d60`.

Requirements: Recipient meets Aura row constraints. Crit probability is already saturated in the actual hit route. For residual cooldown value, recipient equips Radiant Combat and has reducible skill cooldown.

Conflicts: No claim of a universally best placement or guaranteed DPS gain. Radiant cannot improve Archangel 300501 through this mutator.

Next test: 2x2 test: Aura absent/present and Radiant absent/present at low/high Hen Gen ramp, preserving equipment baseline stats.

### SYN-011 — Inferred

Hen Gen conversion plus Thunder Spirit Link and Shock-to-Paralysis is a candidate for shared Lightning amplification on eligible converted attackers. Native conversion excludes Captain type-2 slots; full outgoing damage-route coverage remains unverified.

IDs: `{"heroIds":[1018],"skillGroups":[101801,101802],"otherSkillGroups":[20000457,20000418,20000427],"buffIds":[100006,100013]}`. Native references: `WeaponSkillSpecialRuntime.GetLightningLinkIncomingDamageMultiplier 0x95ae70`, `ParalysisBuffRuntime.TryApplyToShockedTarget 0xa1a080`, `ParalysisBuffRuntime.ApplyParalysisVulnerability 0xa19f10`, `StormTotemBuffRuntime.IsUltimateTarget 0xa1c2e0`, `StormTotemBuffRuntime.TryGetThunderElementOverride 0xa1c9c0`, `HeroUnit.GetEffectiveAttackElement 0x509080`.

Requirements: Hen Gen active is unlocked and active. Attack actually resolves as Lightning, marked target remains valid. Paralysis requires Shock and successful application.

Conflicts: Do not assume elemental conversion preserves native-element-only procs or reaches all 17 units. Thunder Mark counters and true-damage basis not verified here. Do not multiply every listed effect into a final damage estimate.

Next test: Record effective attack element and outgoing/incoming stages for each unit type during the five-second configured conversion window.

### SYN-014 — Inferred

Summon count plus additive summon damage/HP plus Archangel flags is a high-impact formation candidate: it combines more bodies, stronger bodies, and a separate spatial damage multiplier.

IDs: `{"heroIds":[1014,1016,1028,1030,3005,4016],"skillGroups":[300502,101401,101602],"otherSkillGroups":[20000485,20000486,20000513,20000514]}`. Native references: `WeaponSkillSpecialRuntime.GetGlobalSummonCountBonus 0x959e20`, `WeaponSkillSpecialRuntime.GetSummonDamageAndHpPercentPoints 0x95cc10`, `WeaponSkillSpecialRuntime.GetSummonLifetimeExtraSeconds 0x95d030`, `CaptainAngel_3005.GetSummonDamageMultiplier 0x8705f0`, `SummonTreasureDamageRuntime.ApplyOutgoingBonuses 0x5d0670`.

Requirements: At least one valid summon producer. Global contributors enumerate correctly. Summons lie within active, unexpired Archangel flag horizontal range.

Conflicts: Counts, lifetimes and damage multipliers do not establish effective simultaneous DPS. Extra summons can encounter caps, replacement, travel delays or target contention. Configured Archangel level-3 flag values are 6000ms cadence, 350 permille damage and 3000ms duration; observed flag scheduling is separate.

Next test: Measure actual summon count/lifetime/flag coverage and HP-loss attribution for multiple summon types; hold hero levels constant.

### SYN-017 — Inferred

Burn pressure can increase the missing-HP basis available to Poison; Poison detonation and retention equipment may exploit accumulated stacks. This is a test candidate, not a proven recursive damage loop.

IDs: `{"heroIds":[1003,1025],"skillGroups":[100301,102501],"otherSkillGroups":[20000505,20000508,20000515],"buffIds":[100003,100007]}`. Native references: `ElementDebuffDamageRuntime.ComputePoisonStackDamage 0xa11d50`, `ElementDebuffDamageRuntime.ComputePoisonDetonateDamage 0xa11c00`.

Requirements: Target survives enough time to accumulate Poison. Detonation skill/effect actually executes. Talent 148/178 and status cap are controlled.

Conflicts: Detonation removal, retained-half rounding, true conversion and stack-source snapshot remain unresolved. Burn contribution can be capped/reduced in boss modes.

Next test: Log stack count/source before and after detonation with 0/1 Lingering Dream copies; compare normal and boss targets.

### SYN-018 — Inferred

Swordsong, Moonlit Reverie and Purifying Light form a Rend-focused candidate: application/cap increase, extra Rend resolution and threshold forced crit reinforce the target debuff, but their complete proc chain is unverified.

IDs: `{"otherSkillGroups":[20000511,20000507,20000445],"buffIds":[100008]}`. Native references: `ElementDebuffDamageRuntime.ApplyTearVulnerability 0xa10f70`, `ElementDebuffDamageRuntime.GetTearFullStackBonusRatio 0xa129c0`, `ElementDebuffDamageRuntime.ClampMaxStacksForBuff 0xa11a80`.

Requirements: Correct equipment/carriers; target already carries or acquires Rend. Purifying Light configured threshold 10 stacks; verify effective cap >=10. Physical-holder branch for Moonlit Reverie must inspect effective element.

Conflicts: Do not count extra Rend resolutions as new attacks or recursive procs. Table maxStacks alone is not the effective cap. Physical conversion can change eligibility.

Next test: Isolate each effect and combination at 9/10/full-cap Rend; record stacks, tick count, forced crit and attack-context IDs.

### SYN-020 — Unverified

Ice/Freeze teams can conflict with Frost Shatter and Molten Core consuming the control state needed by other attackers. The exact ordering of all Freeze consumers, guaranteed crit and Ice Burst is not yet established.

IDs: `{"heroIds":[1010,1011,1014],"skillGroups":[101001,101101,101401],"otherSkillGroups":[20000412,20000426,20000450,20000489,20000500,20000503],"buffIds":[100005,100006,100011]}`. Native references: `WeaponSkillSpecialRuntime.TryProcMagmaCore 0x970be0`, `WeaponSkillSpecialRuntime.TryProcIceExplosion 0x970020`, `TalentSkillFrozenDamage64.ApplyIncomingDamageIfFrozen 0x92a9c0`.

Requirements: Chill, Freeze and Shock tracked as distinct buff IDs. Record which attack sees the state before a consumer removes it.

Conflicts: Do not equate Chill with Freeze. Do not model Ice Rift extra damage as recursive normal attacks. Freeze immunity, early break and talent behavior vary by path.

Next test: A/B control-preserving Ice team versus consumer effects; log target buffs at each callback and total frozen duration.

### SYN-022 — Inferred

Rapid Fire plus Radiant Combat is a plausible timer engine because extra shots reach the fired dispatcher containing Streamlight; actual accepted callbacks and timer/cast throughput require isolated validation.

IDs: `{"otherSkillGroups":[20000428,20000465]}`. Native references: `WeaponSkillSpecialRuntime.TryProcStreamlight 0x972d60`, `WeaponSkillSpecialRuntime.TryOnNormalAttackFired 0x96be80`, `<CoRapidFire>d__322.MoveNext 0x987850`.

Requirements: Both groups are legal on the selected carrier. Extra shot remains an eligible fired callback with valid SkillCaster and positive crit.

Conflicts: Do not multiply nominal attack rate by expected combo count without measuring scheduling. Cooldown floor/clipping, ready skill, mana and cast busy state limit usefulness.

Next test: Count Streamlight calls and actual timer deltas per original attack and each delayed Rapid Fire shot.

### SYN-028 — Unverified

All-Out Assault, Twin Star Link and other reset/shared-cooldown effects must be checked per recipient class; Captain support in the scalar cooldown mutator is not sufficient proof.

IDs: `{"otherSkillGroups":[20000446,20000466],"heroIds":[3001,3002,3003,3004,3005]}`. Native references: `SkillCaster.ReduceCooldownRemainBySeconds 0x55e1e0`, `CaptainHeroStatBridge.SetUltimateCooldownRemaining 0xb54970`.

Requirements: Effect-specific source activation and recipient selection succeed.

Conflicts: All-Out Assault config says two shared triggers per battle, not two per item. Twin Star config requires exactly two equipped characters; duplicate item semantics unresolved. Archangel fixed cooldown remains an explicit exception in the inspected mutator.

Next test: Test 1/2/3 holders and each recipient class; log shared charge counter and timers.

### SYN-029 — Unverified

Thunder Mark 20000427, Moonlit Reverie 20000507, Lingering Dream 20000515 and related true/extra-hit effects cannot yet be assigned a universal recursive proc policy.

IDs: `{"otherSkillGroups":[20000427,20000507,20000515,20000505]}`. Native references: `WeaponSkillSpecialRuntime.TryOnNormalAttackFired 0x96be80`, `WeaponSkillSpecialRuntime.TryOnNormalAttackResolved 0x96c9c0`, `ElementDebuffDamageRuntime.ComputePoisonDetonateDamage 0xa11c00`.

Requirements: Source-specific fired/resolved/direct/copy contexts must be established.

Conflicts: A named effect and matching description do not prove native call order, recursion, source credit or boss bypass.

Next test: Use pairwise trigger matrix with attack-context IDs and true terminal HP-loss attribution; preserve negative/zero outcomes.

## Coverage limits that must not become assumptions

- **Fully upgraded skills:** preserve maximum configured row and actual star operations separately. 53 entries exceed the simple base-plus-star-upgrade count (including auxiliary candidates). Native level resolver and other upgrade paths were not established. Do not equip table-level-3 passives in the optimizer solely because those rows exist. Per-entry details are in HERO_SKILL_COMPATIBILITY.json.
- **Orange categories/carriers:** pool joins are confirmed configuration facts. Category-compatible hero IDs are candidate sets, not final runtime legality. No rarity-exclusive assumption is made for effects shared across pools.
- **All 17 units:** row auras, shared enemy debuffs, global summon pools and recipient-filtered cooldown changes have different scopes. A global getter does not prove every unit or summon consumes it.
- **Hen Gen:** accumulator/reset/waived-cost credit and slot eligibility are resolved in SYN-031–034. Still verify live event ordering, actual maximum level, every outgoing consumer and competing element overrides.
- **Time Bard passive 100602:** selected-owner/row/stacking rules are resolved in SYN-035/036. Actual maximum level, refresh timing during formation changes and cast-throughput benefit still need verification.
- **Thunder Mark 20000427:** verify hit counter ownership, friendly multi-source counting, copied hits, true-damage basis and boss cap.
- **Freeze:** the slow-like classifier confirms Freeze 100011 and Chill 100005 plus keyword matches; verify application immunity, break/removal ordering, and whether other effects see the pre-removal state.
- **Poison/Rend:** source snapshot, detonation cap/retention, true conversion, overcap stacks and extra resolutions need branch-specific tests.
- **Summons:** enumerate IDs, producer skill and owner; distinguish preexisting from newly spawned units, count/replacement caps, target travel and special projectiles. Summon damage is not automatically inherited caster ATK.
- **Stats:** hero stat lists are conditional candidates. Fixed support magnitudes, target-HP DoTs, status application chance, proc scheduling and summon base growth need distinct consumer mappings.
- **Execution Protocol:** earlier checkpoint reports native helper reading missing group 20000409 while visible effect is 20000422. Do not infer the boss rule from the label.
- **Archive conflicts:** Time Bard 100601 CD=45000 vs wiki 30000; Ice Dragon 101401 CD=20000/InitCD=6000 vs 15000/5000; Spellwarden 20000512 parameter=20000 vs wiki 200000. Raw differences retained in JSON.

## Trial protocol

Use the JSON matrix's minimum telemetry fields and a fixed 17-unit formation. Change one effect at a time while preserving base stats. Include no-effect, single-effect and combined controls; record misses, zero deltas and failed activations. Separate proc checks from success and requested damage/recovery from actual terminal changes. Keep boss/elite/immunity and element conversion explicit. Live trials should be coordinated with the capture/mechanics sessions; these files do not modify or start captures.
