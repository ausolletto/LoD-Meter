# Gear-description conflict catalog

Prepared 2026-11-10T01:52:48.574Z. Existing files only; no extraction, game access, hook/capture/save/checkpoint changes.

The scan covers98 equipment-linked skill groups and101 linked affix rows. It retains92 exact text-difference pairs across36 groups, including20 cosmetic pairs under a limited normalizer. These are source-pair counts, not independent gameplay bugs.

**No runtime mechanic or synergy is confirmed by these descriptions.** Confirmed below means the saved fields demonstrably differ. All executable formulas, triggers, stacking and optimizer eligibility remain unresolved by this catalog.

## High-impact review queue

| Group ID | Archived English label / current Chinese name | Potential conflict | Presets containing group |
|---|---|---|---:|
| 20000419 | Overcharged Core | Charge Overload: basic-only extra chain versus every attack replacing the next shot, with extra target/damage wording. | 10 |
| 20000425 | Overclock | Overclock: second bonus is Lightning damage in skill/localization, Attack Speed in raw affix. | 0 |
| 20000427 | Thunder Mark | Thunder Mark: lightning-hit threshold plus true damage/paralysis versus lightning-carrier marking plus extra lightning damage on any attack. | 7 |
| 20000445 | Purifying Light | Purifying Light: archived affix text describes dispelling a buff/shield, while current skill/affix describes Rend threshold, crit and stacks; localized skill also omits guaranteed crit. | 0 |
| 20000453 | Slayer | Slayer: global chilled/frozen death-count rule for Ice holders versus holder kills, percent cooldown and a one-second limit. | 0 |
| 20000465 | Radiant Combat | Radiant Combat: crit-rate-scaled reduction on each basic attack versus chance equal to crit rate. | 10 |
| 20000466 | All-Out Assault | All-Out Assault: current skill explicitly shares battle opportunities team-wide and says extra holders do not add uses; older text omits this. | 0 |
| 20000483 | Meteor | Meteor: basic attacks versus skill casts. | 0 |
| 20000498 | Blazing Sun | Sun changes Crit Damage in skill text but Crit Rate in linked affix text. | 0 |
| 20000512 | Spellwarden | Spellwarden: archived parameter200000 versus packaged and loaded20000. | 0 |
| 20000513 | Summon Frenzy | Summon Frenzy affix localization describes summon count, while current linked skill/affix describes damage/HP/movement speed. | 6 |
| 20000514 | Advanced Summoning | Advanced Summoning affix localization describes damage/HP, while current linked skill/affix describes count/lifetime. | 6 |

The most consequential text issues include Meteor basic-versus-skill triggering, Thunder Mark effect replacement, Radiant Combat cooldown semantics, Crit Rate versus Crit Damage for Sun, and apparently swapped Summon Frenzy/Advanced Summoning affix localization. No source is chosen as the native truth.

## Parameter and rendering evidence

- Group20000512, row226, EffectParam: current="20000"; archived=200000. Sources: config:OtherSkillConfig:226 versus archive:skillData:226.
- Group20000512, row226, EffectParam: current="20000"; archived="200000". Sources: config:OtherSkillConfig:226 versus wiki:skillLevels:20000512:226.
- 98 previously loaded rows compared with current extracted fields; 0 mismatches. This validates sampled raw fields only, not descriptions or native conversion.
- 2 keys are missing from this archived localization input; this does not prove absence in the current game.
- Placeholder-index differences are recorded literally. Do not render linked AttributeValueRange group IDs as percentages/seconds or assume the formatter uses a particular argument order.
- Archived Actived display labels and numeric/string-only encodings are not counted as semantic parameter disagreements.

## Read exact evidence

- catalog.json: every conflict pair, classification, known conflicts, candidate native references, compatibility requirements and saved-preset uses.
- source-records.json: exact rows, localization keys, English/Chinese text, SHA-256 and JSON pointers into original files; current configuration bundle/pathId provenance is retained in catalog.json.
- native-reference-index.json: exact group-ID literals in existing decoded native instructions, with method/instruction RVAs and source pointers. These are navigation candidates, not verified group ownership or behavior.
- DETAILS.md: all source quotations and group-level verification questions.
- validation.json: source preservation, reference joins, JSON parsing and classification checks.

## Compatibility boundary

Pinned image/metadata/config hashes are required before reusing any native conclusion. The archived localization may differ from the text currently shown in the game. Equipment config IDs, attribute row/pool IDs and OtherSkillConfig group IDs remain separate namespaces. Saved preset presence is inventory evidence only. Reconcile each native trigger/state path before adding an optimizer-safe synergy.

All files are isolated under research/gear-description-conflicts/. The collector, HR01, HR02 and shared checkpoints are unchanged.
