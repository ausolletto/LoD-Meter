> **Installed-build update (16 November 2026):** the active knowledgebase now describes Steam build 26682698. This page remains evidence for build 26540892; its native offsets and live observations must not be transferred automatically. See the [verified patch changes](../patches/steam-26682698/UPDATE.md) and [build compatibility map](BUILD_COMPATIBILITY.json).

# Equipment effects, activation and eligibility — Steam build 26540892

Read [CURRENT_BUILD.json](../CURRENT_BUILD.json), the [knowledgebase guide](../KNOWLEDGEBASE_GUIDE.md), [STAT_SYSTEM.md](STAT_SYSTEM.md), [TARGETING_ATTACK_EVENTS.md](TARGETING_ATTACK_EVENTS.md) and the [foundational Atlas](ATLAS.md) first. This supplement uses the immutable published SQLite knowledgebase and previously build-matched archived native evidence. Codex Cloud did **not** recheck installed GameAssembly or metadata bytes. [EQUIPMENT_RULES.json](EQUIPMENT_RULES.json) gives exact RVAs, source pointers, site checks and limits. **N** denotes a narrow archived-native rule, **C** packaged configuration, **O** a prior scoped observation, and **D** a deduction. None proves a particular player's inventory or deployment.

## Configured pools versus runtime eligibility

The 97 `equipment` rows comprise 16 swords (`剑`), 17 bows (`弓`), 16 staves (`杖`), 15 hammers (`锤`) and 33 accessories (`饰品`). Main, substat and orange pools are separate `equipment_legality` relationships; the configured row, enabled affix and positive weight must be checked for an exact candidate. `EntryWeight` indexes a substat count and rarity stays numeric 4 where recorded. These rules establish **possible rolls**, not an equipped instance, a permitted holder or an active proc. [C: `equipment`, `equipment_affixes`, `equipment_legality`; guide]

| Configured unit category | Configured `weapon_types` | Runtime equip permission established? |
|---|---|---|
| Heroes: 33 | 8 sword, 9 bow, 8 staff, 8 hammer rows | The field gives each row's weapon family. The published snapshot method does not prove the inventory UI's permission check. |
| Defense towers: 13 | 3 sword, 3 bow, 3 staff, 4 hammer rows | Same boundary; a tower row does not prove every holder effect is enabled. |
| Captains: 5 | Each lists sword, bow, staff and hammer | Configured compatibility is broader; actual equip and proc eligibility remain route-specific. |
| Active turrets: 4 | Each lists all four weapon families | Slot enumeration can expose a turret to selected shared getters; it does not make all gear legal or active. |
| Support towers: 16 | Empty `weapon_types` | No weapon family is configured here; this does not settle accessory or special runtime behavior. |

`weapon_types` does not list accessories for any category. `BuildEquipSnapshot` has a distinct saved accessory UID labelled slot2, so an empty weapon-family field cannot be read as a universal accessory rejection. The available excerpt does not establish accessory permission for every unit category. The `HeroEquipStatResolver` path itself is conditional on a unit having that component and a usable owner; summon profiles `7003/7008/7011/7013` previously sampled without it cannot be generalized to every possible summon. [C; N: **EQUIP-001**, `SYN-037`; O: `castle.summon-components-7003`, `castle.summon-component-composition-7008-7011-7013`]

## Snapshot and stat lifecycle

`HeroEquipStatResolver.BuildEquipSnapshot` (`0x530e30`) obtains saved UIDs, resolves the accessory UID labelled slot2 and the weapon UID labelled slot1 to warehouse instances, and passes each instance's `mainAttrs` and `subAttrs` to `ResolveAttrListToSnapshot` (`0x534070`) separately. A UID labelled weapon slot0 is logged but is not used for an instance lookup in this method. Missing UID or instance branches can leave the corresponding snapshot lists empty. This is a narrow statement about this method, not a conclusion about what another active-weapon route may do. [N: **EQUIP-001**, `native-functions.json#/400`, sites `0x5312dc`, `0x5312fd`, `0x53140c`, `0x531485`, `0x5314b2`, `0x5314b7`, `0x5314dc`, `0x5317fc`, `0x531827`; `native-catalog.json` `EquipmentInstanceData.mainAttrs/subAttrs`]

`RefreshSnapshotNow` (`0x533f70`) invalidates element-damage source state, builds the snapshot when `enableEquipSnapshot` is true, clears the accumulated bonus, then consumes selected weapon main/sub and accessory main/sub resolved lists in that order, subject to snapshot-presence flags. `RebuildBonusFromSnapshot` (`0x533ec0`) clears and re-accumulates those cached lists without calling `BuildEquipSnapshot`; it is **not** a fresh save read. `GetBonus` (`0x5321e0`) can lazily call `RefreshSnapshotNow` when the enabled resolver's active-weapon snapshot flag is false. An equip or unequip UI notification path has not been established from these methods, and setting the enabled flag false does not by itself prove all downstream cleanup. [N: **EQUIP-002**, **EQUIP-003**; `native-functions.json#/370`, `/371`, `/377`]

```mermaid
flowchart LR
  P[Configured main, sub and orange pools] --> U[Possible item IDs and rolls]
  U --> W[Saved equipped UID and warehouse instance]
  W --> S[BuildEquipSnapshot: weapon and accessory main/sub lists]
  S --> B[RefreshSnapshotNow: clear and accumulate EquipBonus]
  B --> H[Holder stat channels and on-hit candidates]
  B --> T[Eligible team, slot or nearby getter]
  B --> C[Eligible registered CastleBonus contributor]
  C --> X[Disable / destroy / preview: remove contributor key]
```

Each arrow needs its own guard. Orange-effect group ownership and trigger handling are not inferred from the four ordinary resolved attribute lists. The archive indexes `EquipmentInstanceData.skillIds` separately, and the known `WeaponSkillSpecialRuntime` handlers each check their own conditions. Likewise a saved UID alone does not register a Castle contribution. [N: **EQUIP-D1**, `castle.registration-lifecycle`, `gear.recursion`]

In the selected `HeroStatSystem.RebuildDebugNowCore` (`0x5511a0`) path, a requested refresh calls `RefreshSnapshotNow` before team-bonus work. It later copies `EquipBonus` into `SyncOnHitBuffsFromEquipBonus`; if the equipment resolver is absent or disabled, it calls `ClearOnHitBuffs`. Weapon attack-speed synchronization follows separately. `SyncOnHitBuffsFromEquipBonus` (`0x552d90`) itself clears existing on-hit candidates before considering a list with nonempty buff IDs and positive chances, or a positive single fallback when that list is empty. Thus the observed sync **replaces candidate state**, but does not prove any subsequent hit or buff application. The debug rebuild does not establish the normal equip-change callback schedule. [N: **EQUIP-004**, **EQUIP-005**, **STAT-002**, **ATTACK-003**]

The stat-system supplement traces the holder's equipment attack-speed snapshot feed, while the attack-event supplement separates fired callbacks, projectile delivery and per-target hit work. These are distinct boundaries: a positive speed roll may be suppressed by `20000510` in the interval method; more projectiles do not imply more successful equipment procs or critical restorations. [N: **STAT-001**, **STAT-002**, **ATTACK-003**, `retrigger.rapidfire-fired`, `restore.shared-volley-state`; D: **EQUIP-D2**]

## Effect scope and activation

| Effect or route | Scope and established behavior | Trigger boundary |
|---|---|
| Holder stat snapshot | An enabled resolver turns selected saved main/sub rolls into a current `EquipBonus`; individual effect kinds have their own terms. | Passive read or refresh is not an attack proc. **EQUIP-001–004** |
| Command Aura `20000441` | Each eligible equipped source and type-0 hero target in valid slots within world-Y distance `0.6` adds 75 attack and 75 crit-rate points using current configuration. | A nearby hero/slot getter, not a universal team bonus. `SYN-002` |
| Shared summon gear `20000486`, `20000514`, `20000513` | Occupied friendly hero or fallback turret occurrences feed specific global summon getters, independent of producer ownership; `20000486` and `20000514` add one count each, while `20000513` adds 50 movement-speed points per eligible copy on the controller-init route. | Only producers calling the corresponding getter receive it; GM override can replace normal count composition. `SYN-037–042` |
| Castle equipment fields | `PushCastleHpBonus` rejects previews, requires an enabled equipment snapshot and usable resolver, then registers a key; `CastleStatBonusManager` sums fields, with `EquipmentTotal` as its marked subset. | Disable, destroy and preview transitions release the key. This does not prove every category owns the component. `castle.contributor-sum`, `castle.registration-lifecycle` |
| On-fired `20000465`, `20000428` | Radiant Combat subtracts `configuredSeconds × uncappedNormalCritRate01` from an eligible timer; Rapid Fire can dispatch a nested fired callback under its own recursion guard. | A fired callback is an attempt boundary, not a hit or successful proc. `SYN-003`, `SYN-021`, **ATTACK-005** |
| On-hit candidates and restore | Equipment on-hit buffs are synchronized from the bonus, and hit/restore paths have separate positivity, critical and source guards. | A candidate or `TryProc` call does not prove a buff landed or HP/MP increased. **EQUIP-005**, `restore.crit-event`, `restore.actual-vs-requested` |
| On-crit restoration | The inspected critical-restore route requires an eligible normal-attack context, positive damage and a critical flag; its source check excludes summons, and same-volley state can latch critical heal and percentage mana. | A crit flag is not proof of positive actual restoration or one restoration per projectile. `restore.crit-event`, `restore.shared-volley-state`, `SYN-026` |
| On-kill Gold getter | `GetEquipOnKillGoldBonus` (`0x532700`) exposes stored points. | A getter is not a terminal Gold award. The successful kill-to-award mutation route remains unverified here. |
| Skill-triggered Auto Core `20000430` | Busy state and `nextAllowedTime` gate the attempt; a successful passive ultimate cast advances the internal lockout by 0.5 seconds. | Failed attempts do not advance this lockout; a cast attempt is not a hit. `SYN-025`, `gear.auto-core-icd` |

No row-only **equipment** bonus has been established in this focused pass. Time Bard `100602` is a separately verified row-scoped passive skill, while Command Aura is based on slot type and world-Y distance; their recipient rules must not be exchanged. [N: `SYN-002`, `SYN-035`, `SYN-036`]

The previously recorded Castle bench/deploy tests for equipped Solar and War Giant removed and restored their measured contributions with new instance keys; deployed Archangel registration and a nonzero equipment contribution were also observed. Those are **sampled category/lifecycle evidence**, not a proof that every configured hero, captain, tower, turret or summon registers. [O: `castle.live-solar-eligibility`, `castle.live-war-giant-eligibility`, `castle.live-archangel-nonzero-eligibility`]

## Stacking and conflicts

The established rules have different arithmetic. Command Aura and global summon counts add **eligible occurrences**; CastleBonus adds registered fields. A nonnegative GM summon-count override **replaces** normal gear/support composition. The equipment snapshot and on-hit candidate sync **clear then rebuild** rather than indefinitely appending old values. Same-volley critical-heal and percentage-mana restoration reuse a latch, while Auto Core advances its lockout only after a successful cast. These rules are scoped to their respective getters and event paths. There is no verified common stacking or multiplicative rule for all orange effects, nor a universal on-fired → on-hit → on-kill chain. [N: **EQUIP-002–005**, `SYN-002`, `SYN-025`, `SYN-026`, `SYN-038`, `castle.contributor-sum`, `gear.recursion`]

The precise remaining questions are: (1) the runtime equip/unequip permission check and whether each category may use the accessory slot; (2) the normal notification path from a saved equip change to `RefreshSnapshotNow`, including when disabled snapshots clear holder channels; (3) which active-weapon selection path maps slot0 versus slot1 for each producer; (4) category-specific orange-effect ownership and each successful activation gate; (5) whether on-kill Gold points reach a terminal award function. These gaps cannot be closed by pool legality, method names, or debug rebuild alone. No game attachment, save modification or new installed-binary validation was performed.
