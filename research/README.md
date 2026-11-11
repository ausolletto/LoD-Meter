# General Knowledge

The canonical Codex Cloud reference for Legend of Defenders game mechanics is the `general-knowledge` branch. This contains the current-game knowledgebase, Mechanics Atlas, and enemy/wave scaling research. The earlier `integration/current-game-research` branch is retained as a historical integration reference.

Build `steam-26540892-0eacaceb3536-730594cd90ee`; Steam build `26540892`. Research revision 1.3.

**Future Codex tasks must read `research/CURRENT_BUILD.json` before applying any game-specific finding.** Follow `KNOWLEDGEBASE_GUIDE.md` for queries and refresh instructions.

## Research entry points

- [Current verified build and database identity](CURRENT_BUILD.json)
- [Read-only knowledgebase guide and confidence levels](KNOWLEDGEBASE_GUIDE.md)
- [Versioned SQLite knowledgebase](game-versions/steam-26540892-0eacaceb3536-730594cd90ee/knowledgebase.sqlite)
- [Mechanics Atlas](mechanics-atlas/ATLAS.md)
- [Cross-system evidence ledger](mechanics-atlas/INTERACTIONS.json)
- [Enemy and wave scaling, with scope and unresolved inputs](mechanics-atlas/ENEMY_WAVE_SCALING.md)
- [Enemy and wave evidence ledger](mechanics-atlas/ENEMY_WAVE_EVIDENCE.json)
- [Stat system routes and evidence boundaries](mechanics-atlas/STAT_SYSTEM.md)
- [Machine-readable bounded stat rules](mechanics-atlas/STAT_RULES.json)
- [Targeting and attack-event routes with evidence limits](mechanics-atlas/TARGETING_ATTACK_EVENTS.md)
- [Machine-readable attack-event rules](mechanics-atlas/ATTACK_EVENT_RULES.json)
- [Equipment effects, activation and eligibility](mechanics-atlas/EQUIPMENT_SYSTEM.md)
- [Machine-readable equipment rules](mechanics-atlas/EQUIPMENT_RULES.json)
- [Orange effect compatibility and evidence boundaries](mechanics-atlas/ORANGE_SKILL_COMPATIBILITY.md)
- [All 98 orange effects and legal pools](mechanics-atlas/ORANGE_SKILL_RULES.json)
- [Targeted orange effect, hero-skill and buff relationships](mechanics-atlas/ORANGE_SYNERGY_MATRIX.json)
- [Unit skills and activation evidence](mechanics-atlas/UNIT_SKILLS.md)
- [Unit-skill catalogue and configured level changes](mechanics-atlas/UNIT_SKILL_RULES.json)
- [Targeted unit-to-unit relationships](mechanics-atlas/UNIT_SYNERGIES.json)
- [Unit-skill and orange-effect compatibility](mechanics-atlas/UNIT_ORANGE_COMPATIBILITY.json)
- [Buff and debuff lifecycle evidence](mechanics-atlas/STATUS_EFFECTS.md)
- [Configured status catalogue and bounded rules](mechanics-atlas/STATUS_RULES.json)
- [Targeted status interactions](mechanics-atlas/STATUS_INTERACTIONS.json)
- [Skill casting, cooldown and shared Mana evidence](mechanics-atlas/SKILL_CASTING.md)
- [Bounded casting and Mana rules with worked examples](mechanics-atlas/SKILL_CASTING_RULES.json)
- [Targeted cooldown and Mana interactions](mechanics-atlas/COOLDOWN_MANA_INTERACTIONS.json)
- [Enemy classification, rewards and mode boundaries](mechanics-atlas/ENEMY_CLASSIFICATION_REWARDS.md)
- [All 101 enemies, mode rows and bounded reward rules](mechanics-atlas/ENEMY_REWARD_RULES.json)
- [Targeted enemy and reward interactions](mechanics-atlas/ENEMY_REWARD_INTERACTIONS.json)
- [Unit skill and orange-effect execution deep dive](mechanics-atlas/SKILL_ORANGE_DEEP_DIVE.md)
- [Archived execution chains and candidate boundaries](mechanics-atlas/SKILL_ORANGE_EXECUTION_CHAINS.json)
- [New guarded skill-orange findings](mechanics-atlas/SKILL_ORANGE_FINDINGS.json)

Check the build first, then query the database before extending a mechanic. Use the recorded conditions, limitations and source pointers; preserve historical versions. Do not start new research unless explicitly requested. Repository-wide guidance is in [AGENTS.md](../AGENTS.md).

In Codex Cloud, validate the published database, Atlas pointers and enemy/wave calculations with the existing read-only validators. The enemy/wave validator checks 29 native instruction sites only when the matching local GameAssembly is supplied with `--assembly`; its cloud run does not establish a new installed-build check. See [the knowledgebase guide](KNOWLEDGEBASE_GUIDE.md) for query examples and preserve numerical game IDs, formula text and evidence labels when continuing research.

This is a read-only research package. It adds no application code, launches no game process, attaches no observer, and changes no game or save files.

| Content | Rows |
|---|---:|
| config_tables | 54 |
| config_rows | 14968 |
| units | 71 |
| unit_progression | 1814 |
| skill_levels | 996 |
| equipment | 97 |
| equipment_affixes | 835 |
| equipment_legality | 5798 |
| orange_effects | 98 |
| talents | 596 |
| treasures | 47 |
| enemies | 101 |
| buffs | 138 |
| summons | 13 |
| mechanics | 155 |
| mechanic_revisions | 164 |
| native_methods | 639 |

The local acquisition preserves 7,023 source occurrences as 1,401 unique original files. The full local database also indexes 234 research documents. The publication keeps the factual configuration, original scoped findings, source hashes and exact evidence locators; raw game content and private source documents remain in the local archive.

- [Build and comparison report](game-versions/steam-26540892-0eacaceb3536-730594cd90ee/BUILD_COMPARISON.md)
- [Mechanics atlas: foundational systems and cross-system paths](mechanics-atlas/ATLAS.md)
- [Mechanics summary](game-versions/steam-26540892-0eacaceb3536-730594cd90ee/MECHANICS_SUMMARY.md)
- [Unresolved mechanics and data gaps](game-versions/steam-26540892-0eacaceb3536-730594cd90ee/OPEN_QUESTIONS.md)
- [Validation results](game-versions/steam-26540892-0eacaceb3536-730594cd90ee/validation-tests.json)
- [Publication contents](game-versions/steam-26540892-0eacaceb3536-730594cd90ee/PUBLICATION_POLICY.md)

Preset 2 and Preset 8 were audited against a fresh stable DB+WAL copy. Exact formations, gear UIDs, rolls, save hashes and findings are private local deliverables. They are deliberately absent from this GitHub package. The reusable audit script is included.

