> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Unit skills — Steam build 26540892

Read [CURRENT_BUILD.json](../CURRENT_BUILD.json), the [knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md), the [Mechanics Atlas](ATLAS.md), and the [orange compatibility atlas](ORANGE_SKILL_COMPATIBILITY.md) before extending a claim. This page indexes the published configuration and previously archived, build-matched native findings. Codex Cloud did not recheck installed GameAssembly bytes or execute the game. A configured skill, level or description does not prove that it is unlocked or executes through a particular callback.

[UNIT_SKILL_RULES.json](UNIT_SKILL_RULES.json) contains all configured unit identities, exact unit-skill links, and every `SkillConfig` level row linked to a unit. The level rows retain original numeric IDs, names, descriptions, raw effect/target/activation/cooldown/Mana/summon fields, nonempty parameters with original units and safe normalizations, and source pointers. Each linked group also lists its raw level-to-level changes. These changes are **configuration differences**, not proven runtime upgrade effects. `SkillConfig.Actived` codes 0/1/2/3 and `Act_Logic` are retained as numeric codes, with searchable `normal_attack_like`, `active_like`, `passive_like` and `special_like` hints. Their distributions suggest families, but the codes alone do not establish a native event. In particular, code 3 spans captain and defense-tower groups and is not proof of a universal “ultimate” path. Empty parameters are omitted from this catalogue but remain in `research/config-tables.json` and the immutable database.

| Coverage measure | Count | Boundary |
|---|---:|---|
| Configured units | 71 | 33 heroes, 16 support towers, 13 defense towers, 5 captains, 4 active turrets. |
| Unit-skill links | 374 | Includes base `Skill` and star add/upgrade references; links are not 374 distinct skills. |
| Distinct linked groups | 189 | 187 have published definitions; two missing groups belong only to disabled unit `2011`. |
| Linked `SkillConfig` level rows | 633 | These are the per-level unit ability catalogue. |
| Other published skill-level rows | 143 unlinked `SkillConfig` + 220 `OtherSkillConfig` | The latter are the existing orange catalogue; 776 + 220 = 996 total database rows. Unlinked rows are not assigned to a unit. |
| Linked groups with at least one bounded confidence-1 native route | 9 / 187 defined | A native application, producer, getter or selection route; **not** a complete skill execution profile. |
| Defined linked groups without a bounded native route here | 178 / 187 | Descriptions, raw parameters and level differences remain configuration evidence. |
| Unit-to-unit relationships | 8 targeted | 2 direct nonstacking selections, 3 conditional route compositions, 3 unresolved. |
| Unit-to-orange relationships | 13 targeted | 6 conditional, 5 independently compatible, 1 guarded conflict, 1 unresolved. |

The two missing groups are `201101` and `201102`, each appearing twice among base and star references for disabled unit `2011`. They are recorded in the knowledgebase's `config_reference_gaps`. This catalogue does not invent level rows for them. The 143 unlinked `SkillConfig` rows can include non-unit producers; assigning them to a character would require separate evidence.

## Activation boundaries

The nine linked groups with a bounded native route are `100401` (Flame Aide summon request), `100402` (selected summon setup passive), `100601` (Time Bard flat timer removal), `100602` (selected Time Bard row passive), `101402` (Dragon Mom summon request), `101801` (Hen Gen target buff and element override), `101802` (selected Hen Gen Mana-credit passive), `102801` (King Shield summon request), and `300502` (Archangel timed flag helper). Their exact source slugs, guards and limitations are in the machine file. Fixed timer rejection for Archangel `300501` is additionally documented by `SYN-030`; it does not establish that skill's activation route.

```mermaid
flowchart LR
  Row[SkillConfig level row] --> Link[Unit Skill / star link]
  Link --> Runtime[Active runtime unit and selected level]
  Runtime --> Fired[Normal attack fired]
  Runtime --> Hit[Per-target hit / status]
  Runtime --> Cast[Cast and Mana boundary]
  Runtime --> Passive[Selected passive getter]
  Runtime --> Spawn[Summon request / setup]
  Runtime --> Flag[Timed flag state]
  Fired --> Guards[Route-specific guards]
  Hit --> Guards
  Cast --> Guards
  Passive --> Guards
  Spawn --> Guards
  Flag --> Guards
  Guards --> Applied[Successful effect if final gates pass]
```

This is an event taxonomy, not a common call stack. Archived evidence distinguishes normal-attack-fired callbacks from per-target hits, critical hits, damage and death [attack-event atlas](TARGETING_ATTACK_EVENTS.md). It does **not** bind every configured normal-attack group to those callbacks. None of the nine group-specific bounded routes establishes a universal on-crit, on-kill or death-event skill rule; no such group was promoted from a description. Time Bard's `100601` active route removes flat seconds only from eligible occupied type-0 hero timers. `100602` instead selects one Bard and gives 10/15/20 reduction points by configured level to the *other* type-0 heroes in its three-slot row; those points enter ordinary duration scaling. A zero remaining timer is not a successful cast. [N: `SYN-006`, `SYN-030`, `SYN-035`, `SYN-036`.]

Hen Gen `101801` can apply runtime buffs `10180101`–`10180103` to eligible slot content types 0, 1 and 3, excluding captain type 2. Arrival can be delayed, and the effective-element getter has an earlier override. Level-3 buff `10180103` has a separate type-0 hero condition for the inspected Mana waiver. Passive `101802` credits eligible Mana relative to the current Castle maximum and selects one owner; its points are not proof that every attack or summon consumes them. Waived configured cost and paid actual deduction are distinct credit paths. [N: `SYN-031`–`SYN-034`, `SYN-043`.]

The traced summon producers `100401`, `101402`, `102801` consume the shared count bonus but have different request formulas. For `100401`, `1 + max(0, globalBonus)` is **per helper invocation**, not a whole-cast total. `102801` uses its positive `SummonNum` or fallback 3 rather than description parameters 2/3/4. Summon setup can add selected `100402` points to eligible equipment points in **one** HP/ATK factor; the produced summon must actually follow that setup path. Archangel `300502` only boosts a summon within a valid unexpired flag's horizontal radius; it is not global. [N: `SYN-015`, `SYN-039`, `SYN-042`.]

## Unit-to-unit relationships

[UNIT_SYNERGIES.json](UNIT_SYNERGIES.json) records exact source and recipient IDs, conditions, scope, stacking, confidence and original finding pointers. The two direct selection rules are multiple Time Bards on `100602` (highest level, equal level last encountered) and multiple Hen Gens on `101802` (highest level, equal level first encountered; selected-owner replacement resets the accumulator). They are nonstacking on their named route. The conditional compositions are Time Bard active `100601` reducing an eligible Hen Gen timer, Flame Aide passive `100402` entering a qualifying `100401` summon setup, and Archangel flag `300502` affecting a qualifying `100401` summon within radius. These require the listed runtime recipient, helper and placement gates; actual co-activation was not observed here. Three additional candidates remain unknown: whether Hen Gen `101801` consumes the Bard passive's ordinary ultimate getter, whether Hen Gen active and passive create a universal elemental damage benefit, and whether configured Poison skills `100301`/`102501` share a native stack route. [Native: `SYN-006`, `SYN-015`, `SYN-031`–`SYN-036`, `SYN-039`, `SYN-042`; supported incomplete: `SYN-017`.]

## Unit skills and orange effects

[UNIT_ORANGE_COMPATIBILITY.json](UNIT_ORANGE_COMPATIBILITY.json) carries forward the **13** hero-skill pairs in [ORANGE_SYNERGY_MATRIX.json](ORANGE_SYNERGY_MATRIX.json) only when the skill group is linked to a configured unit. It preserves the prior classification, conditions, evidence and unresolved question; it adds the exact unit ID and source relation ID. The supported relationships cover Command Aura and Hen Gen passive, Radiant Combat with Time Bard's active/passive and Archangel's fixed timer guard, summon count/setup gear with traced producers and passive, Frost Blessing with Hen Gen conversion/credit, and Infinite Arcana with Hen Gen credit. Thunder Spirit Link plus Hen Gen conversion stays unknown. There is no automatic inference for the other orange groups or for matching elemental descriptions.

The remaining gaps are full runtime activation and recipient paths for 178 defined linked groups, actual level availability, on-hit/on-crit/on-kill eligibility by producer, cooldown and Mana scheduling across all categories, status immunity/application outcomes, summon survival and source ownership, and combined live frequencies. The immutable knowledgebase retains archived hypotheses and revisions; this Atlas adds no new database or game instrumentation.
