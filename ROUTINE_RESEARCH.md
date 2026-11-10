# Routine research results

Prepared 2026-11-10T00:57:16.971Z. HR01 was not analyzed or executed. No model switch, game attach, save edit or deployment.

## Name-to-ID mappings

The join uses English/localization keys from the existing archived armory-data.json and matching keys in the previously extracted current configuration. It establishes names/IDs, not native behavior or current installed English translation. Full rows, keys, source hashes and name differences are in research/name-id-mappings.json.

| Requested name | Skill group / hero / monster IDs | Namespace |
|---|---|---|
| Radiant Combat | 20000465 | OtherSkillConfig |
| Command Aura | 20000441 | OtherSkillConfig |
| Thunder Mark | 20000427 | OtherSkillConfig |
| Thunder Spirit Link | 20000457 | OtherSkillConfig |
| Moonlit Reverie | 20000507 | OtherSkillConfig |
| Summon Frenzy | 20000513 | OtherSkillConfig |
| Advanced Summoning | 20000514 | OtherSkillConfig |
| Paralyzing Strike (orange) | 20000418 | OtherSkillConfig |
| Time Bard | 1006 | CharactorConfig |
| Hen Gen | 1018 | CharactorConfig |
| Mirror Turret | 2010 | CharactorConfig |
| Solar Turret | 2013 | CharactorConfig |
| Fallen Angel | 9017, 97004 | MonsterConfig |
| Pirate King | 9021, 9022, 9023 | MonsterConfig |
| Prime Demon | 9024, 9025, 9026 | MonsterConfig |

Fallen Angel9017 is referenced by Otherverse dungeon6,8,9;97004 shares the English label but is separate. Pirate King9021–9023 links to dungeon10–12. Prime Demon9024–9026 links to dungeon13–15. These are configuration relationships, not proof of boss/farming mechanics.

Radiant Combat20000465 has conflicting wording: the skill/localization describes crit-rate-scaled cooldown reduction per basic attack; linked affix descriptions mention a chance equal to crit rate. Do not choose a formula without native verification. Thunder Spirit Link may be called Lightning Link in older translation dictionaries. Paralysis100013 is a status, not Paralyzing Strike20000418.

Solar2013 has base group2013, active201301 and separate enhancement201302 rows. Its enhancement description mentions enemy deaths and diamonds; this is a description-only lead, not evidence of living-boss reward-on-hit.

## Ten presets located

Source: heroSelect.teams inside the current save, read in a read-only transaction; full source/logical snapshot hash is in research/preset-catalog.json. The existing project snapshot has matching names, roster maps and equipment assignment maps for all ten. This does not assert all equipment rolls, runtime stats or later save states are identical.

| Display # | Saved name | Units | Equipment references |
|---|---|---:|---:|
| 1 | Rift AoE Rewards | Arc Solar Sustain TEST | 17 | 30 |
| 2 | Archangel Summons | 17 | 30 |
| 3 | Zeus Thunder AoE | 17 | 30 |
| 4 | Physical Rend | 17 | 30 |
| 5 | Fire Poison | 17 | 30 |
| 6 | Ice Freeze | 17 | 30 |
| 7 | Poison Thunder Hybrid | 17 | 30 |
| 8 | Maximum Wave Push | 17 | 30 |
| 9 | Boss Killer | 17 | 30 |
| 10 | Rift Raid Endurance | 17 | 30 |

Saved currentTeamIndex=1; top-level roster matches team indices 0 (zero-based). All equipment UIDs resolve. Saved membership does not prove deployed contribution or eligibility.

research/preset-effect-coverage.json maps named gear and units to actual saved carriers. Counts reflect presence, not benefit:

- Radiant Combat: 10/10 presets.
- Command Aura: 8/10 presets.
- Thunder Mark: 7/10 presets.
- Thunder Spirit Link: 3/10 presets.
- Moonlit Reverie: 6/10 presets.
- Summon Frenzy: 6/10 presets.
- Advanced Summoning: 6/10 presets.
- Paralyzing Strike (orange): 5/10 presets.
- Time Bard: 10/10 presets.
- Hen Gen: 9/10 presets.
- Mirror Turret: 7/10 presets.
- Solar Turret: 1/10 presets.

## Prepared test matrices

38 cases:10 Castle-defense,16 restoration,9 orange/support interaction and3 Rift-boss protocols. All outcomes remain null and all trials are marked prepared-not-executed. See TEST_MATRICES.md and research/test-matrices.json.

Cases include owned-equipment/roll candidates from the located presets, explicit controls, required signals, unresolved instrumentation and discriminating outcomes. No damage/DR formula is promoted by preparation. HR01 remains reserved for the higher model.

## Resume

Routine name/preset discovery is complete for the15 requested labels in this artifact. Continue localization provenance checks and resolve metadata cross-references as needed; do not rerun extraction. The higher model can begin HR01 with the located presets and CASTLE-01..10 protocols. Saved checkpoint claims that presets were not located are superseded by this dated update, preserved in checkpoint-history.
