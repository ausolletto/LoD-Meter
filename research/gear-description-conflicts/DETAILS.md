# Exact gear-description differences

All descriptions are source claims, not native proof. Numerical IDs and source-record references below resolve to source-records.json; native literal hints are not semantic verification.

## 20000419: Overcharged Core
Current name: 充能过载. Review P1/Inferred: Charge Overload: basic-only extra chain versus every attack replacing the next shot, with extra target/damage wording.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 10/10.
Next discriminator: Observe counted event, replacement versus addition, chain targets and paralysis with originating attack IDs.

### GD-014 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:14 → Desc: 持有者每进行{0}次普攻，下一次普攻额外触发一次【闪电链】，并对主目标周围的敌人施加【麻痹】。
- config:EquipAttributeConfig:49 → Desc: 持有者每进行{0}次攻击，下次攻击变为发出闪电链，对5个敌人造成{2}%攻击力的雷属性伤害。造成范围【麻痹】及{1}%攻击力的雷属性伤害。

Archived English associated with 其他技能_14_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].
Archived English associated with 装备词条_49_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].

### GD-015 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:14 → Desc: 持有者每进行{0}次普攻，下一次普攻额外触发一次【闪电链】，并对主目标周围的敌人施加【麻痹】。
- loc:其他技能_14_Desc → cn: 持有者每进行{0}次攻击，下次攻击变为发出【闪电链】。额外造成范围【麻痹】。

Archived English associated with 其他技能_14_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].
Archived English associated with 其他技能_14_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].

### GD-016 — current-skill-vs-archived-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:14 → Desc: 持有者每进行{0}次普攻，下一次普攻额外触发一次【闪电链】，并对主目标周围的敌人施加【麻痹】。
- archive:skillData:14 → Desc: 持有者每进行{0}次攻击，下次攻击变为发出闪电链，对5个敌人造成{2}%攻击力的雷属性伤害。造成范围【麻痹】及{1}%攻击力的雷属性伤害。

Archived English associated with 其他技能_14_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].
Archived English associated with 其他技能_14_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].

### GD-017 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:49 → Desc: 持有者每进行{0}次攻击，下次攻击变为发出闪电链，对5个敌人造成{2}%攻击力的雷属性伤害。造成范围【麻痹】及{1}%攻击力的雷属性伤害。
- loc:装备词条_49_Desc → cn: 持有者每进行{0}次攻击，下次攻击变为发出【闪电链】。额外造成范围【麻痹】。

Archived English associated with 装备词条_49_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].
Archived English associated with 装备词条_49_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].

### GD-075 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:14 → Desc: 持有者每进行{0}次普攻，下一次普攻额外触发一次【闪电链】，并对主目标周围的敌人施加【麻痹】。
- wiki:skillLevels:20000419:14 → Desc: 持有者每进行{0}次攻击，下次攻击变为发出【闪电链】。额外造成范围【麻痹】。

Archived English associated with 其他技能_14_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].
Archived English associated with 其他技能_14_Desc: After every {0} attacks, the holder's next attack becomes a [Chain Thunder]. Also applies AoE [Paralysis].

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:14",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "10",
      "EffectType2": "千分比",
      "EffectParam2": "300",
      "EffectType3": "千分比",
      "EffectParam3": "300"
    }
  }
]
```
Native literal candidates: WeaponSkillChargeOverload20000419.TryProcOnNormalAttackFired entry0x98b750, instruction0x98b832; WeaponSkillChargeOverload20000419.TryProcOnNormalAttackFired entry0x98b750, instruction0x98b881
Saved uses: P1 Archangel[3005] equip1Uid UIDb2d79507311c4457aaf6b7d1ed06ec3a; P1 Mirror[2010] equip1Uid UID0553fe4471cc4ed9aae615314cc14254; P2 Archangel[3005] equip1Uid UIDb2d79507311c4457aaf6b7d1ed06ec3a; P2 Mirror[2010] equip1Uid UID0553fe4471cc4ed9aae615314cc14254; P2 Dragon Gun[6002] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P2 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P2 War Giant[1031] equip1Uid UIDefd774ba894e4e7090a8581253054830; P3 Mirror[2010] equip1Uid UID0553fe4471cc4ed9aae615314cc14254; P3 Dragon Gun[6002] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P3 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P3 Zap Ranger[1017] equip1Uid UIDe91aef21ab0c40e58abcfc168a196615; P4 Mirror[2010] equip1Uid UID0553fe4471cc4ed9aae615314cc14254; P4 Dragon Gun[6002] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P4 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P4 Time Bard[1006] equip1Uid UIDce84c5ed85304e5dada4f2cebd67bc39; P4 Zap Ranger[1017] equip1Uid UID362fb4f484cd42068a177514df91fab1; P5 Blaze[2001] equip1Uid UID362fb4f484cd42068a177514df91fab1; P5 Fire Tree[2008] equip1Uid UIDefd774ba894e4e7090a8581253054830; P5 Stinger[2005] equip1Uid UIDe1d411ed59894c9c9a44d3fa9bf7b428; P5 Dragon Gun[6002] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P5 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P5 Time Bard[1006] equip1Uid UIDce84c5ed85304e5dada4f2cebd67bc39; P6 Elder Bow[2007] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P6 Mirror[2010] equip1Uid UID0553fe4471cc4ed9aae615314cc14254; P6 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P6 Cryomancer[1010] equip1Uid UIDb2d79507311c4457aaf6b7d1ed06ec3a; P6 Frost Gun[1013] equip1Uid UIDc8f7096b524341b985a411c7f9fe45ce; P6 Time Bard[1006] equip1Uid UIDce84c5ed85304e5dada4f2cebd67bc39; P7 Stinger[2005] equip1Uid UIDc6089691016744868a6396247fba85af; P7 Dragon Gun[6002] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P7 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P7 Time Bard[1006] equip1Uid UIDce84c5ed85304e5dada4f2cebd67bc39; P8 Mirror[2010] equip1Uid UID0553fe4471cc4ed9aae615314cc14254; P8 Dragon Gun[6002] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P8 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P8 Time Bard[1006] equip1Uid UIDce84c5ed85304e5dada4f2cebd67bc39; P9 Stinger[2005] equip1Uid UIDc251342cff5c46eb98756c0bcd823730; P9 Dragon Gun[6002] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P9 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P9 Time Bard[1006] equip1Uid UIDce84c5ed85304e5dada4f2cebd67bc39; P10 Mirror[2010] equip1Uid UID0553fe4471cc4ed9aae615314cc14254; P10 Dragon Gun[6002] equip1Uid UID5fab1254e4f44b0c99d7207275347d78; P10 Annih Beam[6003] equip1Uid UIDa8fb10cf14d54425bb505b973fc185c0; P10 Time Bard[1006] equip1Uid UIDce84c5ed85304e5dada4f2cebd67bc39

## 20000425: Overclock
Current name: 超频过载. Review P1/Inferred: Overclock: second bonus is Lightning damage in skill/localization, Attack Speed in raw affix.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Trace actual stat field modifications and expiration; do not convert the raw parameter to an assumed effect.

### GD-021 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:18 → Desc: 提升持有者{0}%的攻击力，{1}%雷属性伤害，{2}秒后，暂时虚化持有者，直到下场战斗开始。
- config:EquipAttributeConfig:64 → Desc: 提升持有者{0}%的攻击力，{1}%的攻击速度，{2}秒后，暂时虚化持有者，直到下场战斗开始。

Archived English associated with 其他技能_18_Desc: Increases the holder's Attack by {0}% and Thunder Damage by {1}%. After {2} seconds, the holder temporarily phases out until the next battle begins.
Archived English associated with 装备词条_64_Desc: Increases the holder's Attack by {0}% and Thunder Damage by {1}%. After {2} seconds, the holder temporarily phases out until the next battle begins.

### GD-022 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:64 → Desc: 提升持有者{0}%的攻击力，{1}%的攻击速度，{2}秒后，暂时虚化持有者，直到下场战斗开始。
- loc:装备词条_64_Desc → cn: 提升持有者{0}%的攻击力，{1}%雷属性伤害，{2}秒后，暂时虚化持有者，直到下场战斗开始。

Archived English associated with 装备词条_64_Desc: Increases the holder's Attack by {0}% and Thunder Damage by {1}%. After {2} seconds, the holder temporarily phases out until the next battle begins.
Archived English associated with 装备词条_64_Desc: Increases the holder's Attack by {0}% and Thunder Damage by {1}%. After {2} seconds, the holder temporarily phases out until the next battle begins.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:18",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "2000",
      "EffectType2": "千分比",
      "EffectParam2": "2000",
      "EffectType3": "毫秒",
      "EffectParam3": "25000"
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000427: Thunder Mark
Current name: 雷鸣印记. Review P1/Inferred: Thunder Mark: lightning-hit threshold plus true damage/paralysis versus lightning-carrier marking plus extra lightning damage on any attack.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 7/10.
Next discriminator: Record mark source/eligibility, counter increments, triggering damage class and actual result components.

### GD-023 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:20 → Desc: 持有者会标记目标，目标受到{0}次雷属性伤害时，会造成{1}％真实伤害并【麻痹】
- config:EquipAttributeConfig:29 → Desc: 雷属性持有者攻击时标记目标，使其受到的任何攻击额外造成一次{0}%的雷属性伤害

Archived English associated with 其他技能_20_Desc: The holder marks its target. After the target takes Thunder Damage {0} times, it takes {1}% True Damage and is inflicted with [Paralysis].
Archived English associated with 装备词条_29_Desc: When a Thunder holder attacks, the target is marked. Any attack against the marked target triggers an additional instance of {0}% Thunder Damage.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:20",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "5",
      "EffectType2": "千分比",
      "EffectParam2": "100",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.TryOnNormalAttackFired entry0x96be80, instruction0x96c0e7
Saved uses: P2 Arc[2003] equip1Uid UID1d6178333fba4e7ba5e277d508c3b1fc; P3 Arc[2003] equip1Uid UID1d6178333fba4e7ba5e277d508c3b1fc; P3 Skybreaker[1019] equip1Uid UIDbbd030d3042b476ea8ba665d3015cf45; P4 Arc[2003] equip1Uid UID1d6178333fba4e7ba5e277d508c3b1fc; P7 Arc[2003] equip1Uid UID1d6178333fba4e7ba5e277d508c3b1fc; P7 Skybreaker[1019] equip1Uid UID190bbcd62fbc4a2fb7d611de3d9387d6; P8 Arc[2003] equip1Uid UID1d6178333fba4e7ba5e277d508c3b1fc; P9 Arc[2003] equip1Uid UID1d6178333fba4e7ba5e277d508c3b1fc; P9 Skybreaker[1019] equip1Uid UID190bbcd62fbc4a2fb7d611de3d9387d6; P10 Arc[2003] equip1Uid UID1d6178333fba4e7ba5e277d508c3b1fc

## 20000445: Purifying Light
Current name: 净化之光. Review P1/Inferred: Purifying Light: archived affix text describes dispelling a buff/shield, while current skill/affix describes Rend threshold, crit and stacks; localized skill also omits guaranteed crit.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Identify actual numeric group and handler, then record threshold, crit, extra stack and dispel outcomes separately.

### GD-031 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:36 → Desc: 持有者攻击目标时，若该目标已有至少{0}层【撕裂】,则本次攻击必定暴击，并叠加{1}层【撕裂】。
- config:EquipAttributeConfig:56 → Desc: 若该目标已有至少10层撕裂,则本次普攻必定暴击,并叠加2层撕裂。

Archived English associated with 其他技能_36_Desc: When the holder attacks a target with at least 10 stacks of [Rend], it applies 2 additional stacks of [Rend].
Archived English associated with 装备词条_56_Desc: The holder's attacks remove one buff from the target, including Shields.

### GD-032 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:36 → Desc: 持有者攻击目标时，若该目标已有至少{0}层【撕裂】,则本次攻击必定暴击，并叠加{1}层【撕裂】。
- loc:其他技能_36_Desc → cn: 持有者攻击目标时，若该目标已有至少10层【撕裂】,并叠加2层【撕裂】。

Archived English associated with 其他技能_36_Desc: When the holder attacks a target with at least 10 stacks of [Rend], it applies 2 additional stacks of [Rend].
Archived English associated with 其他技能_36_Desc: When the holder attacks a target with at least 10 stacks of [Rend], it applies 2 additional stacks of [Rend].

### GD-033 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:56 → Desc: 若该目标已有至少10层撕裂,则本次普攻必定暴击,并叠加2层撕裂。
- loc:装备词条_56_Desc → cn: 持有者攻击时会驱散敌人身上的一个增益效果（包括护盾）。

Archived English associated with 装备词条_56_Desc: The holder's attacks remove one buff from the target, including Shields.
Archived English associated with 装备词条_56_Desc: The holder's attacks remove one buff from the target, including Shields.

### GD-083 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:36 → Desc: 持有者攻击目标时，若该目标已有至少{0}层【撕裂】,则本次攻击必定暴击，并叠加{1}层【撕裂】。
- wiki:skillLevels:20000445:36 → Desc: 持有者攻击目标时，若该目标已有至少10层【撕裂】,并叠加2层【撕裂】。

Archived English associated with 其他技能_36_Desc: When the holder attacks a target with at least 10 stacks of [Rend], it applies 2 additional stacks of [Rend].
Archived English associated with 其他技能_36_Desc: When the holder attacks a target with at least 10 stacks of [Rend], it applies 2 additional stacks of [Rend].

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:36",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "10",
      "EffectType2": "固定",
      "EffectParam2": "2",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000453: Slayer
Current name: 狂屠者. Review P1/Inferred: Slayer: global chilled/frozen death-count rule for Ice holders versus holder kills, percent cooldown and a one-second limit.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Observe death source, target status, eligible carriers, timer deltas and shared holder-count state.

### GD-036 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:42 → Desc: 场上每有{0}个【寒冷】敌人死亡时，冰属性持有者的冷却减少{1}秒，【冻结】敌人会被计算2次；但场上的狂屠者越多，所需的死亡数也越多。
- config:EquipAttributeConfig:58 → Desc: 持有者每击杀一名敌人，减少技能冷却{0}%（1秒内最多触发1次）

Archived English associated with 其他技能_42_Desc: Whenever {0} [Chilled] enemies die on the battlefield, reduces the cooldown of Ice holders by {1} seconds. Each [Frozen] enemy counts as two. However, the more Slayers on the battlefield, the more kills are required.
Archived English associated with 装备词条_58_Desc: Each enemy killed by the holder reduces skill cooldown by {0}%. (Can trigger at most once per second.)

### GD-037 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:42 → Desc: 场上每有{0}个【寒冷】敌人死亡时，冰属性持有者的冷却减少{1}秒，【冻结】敌人会被计算2次；但场上的狂屠者越多，所需的死亡数也越多。
- loc:其他技能_42_Desc → cn: 场上每有{0}个【寒冷】敌人死亡时，冰属性持有者的冷却减少{1}秒，【冻结】敌人会算作2名【寒冷】敌人；但场上的狂屠者越多，所需的死亡数也越多。

Archived English associated with 其他技能_42_Desc: Whenever {0} [Chilled] enemies die on the battlefield, reduces the cooldown of Ice holders by {1} seconds. Each [Frozen] enemy counts as two. However, the more Slayers on the battlefield, the more kills are required.
Archived English associated with 其他技能_42_Desc: Whenever {0} [Chilled] enemies die on the battlefield, reduces the cooldown of Ice holders by {1} seconds. Each [Frozen] enemy counts as two. However, the more Slayers on the battlefield, the more kills are required.

### GD-085 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:42 → Desc: 场上每有{0}个【寒冷】敌人死亡时，冰属性持有者的冷却减少{1}秒，【冻结】敌人会被计算2次；但场上的狂屠者越多，所需的死亡数也越多。
- wiki:skillLevels:20000453:42 → Desc: 场上每有{0}个【寒冷】敌人死亡时，冰属性持有者的冷却减少{1}秒，【冻结】敌人会算作2名【寒冷】敌人；但场上的狂屠者越多，所需的死亡数也越多。

Archived English associated with 其他技能_42_Desc: Whenever {0} [Chilled] enemies die on the battlefield, reduces the cooldown of Ice holders by {1} seconds. Each [Frozen] enemy counts as two. However, the more Slayers on the battlefield, the more kills are required.
Archived English associated with 其他技能_42_Desc: Whenever {0} [Chilled] enemies die on the battlefield, reduces the cooldown of Ice holders by {1} seconds. Each [Frozen] enemy counts as two. However, the more Slayers on the battlefield, the more kills are required.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:42",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "10",
      "EffectType2": "毫秒",
      "EffectParam2": "4000",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000465: Radiant Combat
Current name: 流光战法. Review P1/Inferred: Radiant Combat: crit-rate-scaled reduction on each basic attack versus chance equal to crit rate.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 10/10.
Next discriminator: Record actual eligible basic events, resolved crit input and native timer mutations; do not select a formula from either text.

### GD-044 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:51 → Desc: 每次普攻减少自身暴击率×{0}秒冷却，暴击率不封顶。
- config:EquipAttributeConfig:62 → Desc: 持有者每次攻击都有概率减少{0}秒冷却，概率等于自身暴击率。

Archived English associated with 其他技能_51_Desc: Each basic attack reduces the cooldown by a number of seconds equal to Crit Rate × {0}. Crit Rate has no cap.
Archived English associated with 装备词条_62_Desc: Each of the holder's attacks has a chance to reduce cooldown by {0} seconds. The chance is equal to their crit rate.

### GD-045 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:51 → Desc: 每次普攻减少自身暴击率×{0}秒冷却，暴击率不封顶。
- config:EquipAttributeConfig:10016 → Desc: 持有者每次攻击都有概率减少{0}秒冷却，概率等于自身暴击率。

Archived English associated with 其他技能_51_Desc: Each basic attack reduces the cooldown by a number of seconds equal to Crit Rate × {0}. Crit Rate has no cap.
Archived English associated with 装备词条_10016_Desc: Each of the holder's attacks has a chance to reduce cooldown by {0} seconds. The chance is equal to their crit rate.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:51",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "毫秒",
      "EffectParam": "1000",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: P1 Time Bard[1006] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P1 Red Rose[1024] equip2Uid UIDaab2913349ff4f24bc3e29c1daef66ef; P1 Drum Cats[1007] equip2Uid UID024af82c33644ad5bed53351b54efdf1; P1 Cat Caster[1008] equip2Uid UID468ba194476d4fd9a2c11eda2000a940; P2 Time Bard[1006] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P3 Hen Gen[1018] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P4 Hen Gen[1018] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P5 Hen Gen[1018] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P6 Elder Bow[2007] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P7 Hen Gen[1018] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P8 Ice Angel[1011] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P9 Ice Angel[1011] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e; P10 Ice Angel[1011] equip2Uid UIDa7d16024fc024264a2721e9b43dc027e

## 20000466: All-Out Assault
Current name: 全军突击. Review P1/Inferred: All-Out Assault: current skill explicitly shares battle opportunities team-wide and says extra holders do not add uses; older text omits this.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Follow the actual shared counter, reset and successful-ultimate transition with one/two carriers.

### GD-046 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:52 → Desc: 持有者释放大招后，刷新全部英雄技能冷却。全队每场战斗共用{0}次触发机会，多名持有者不增加次数。
- config:EquipAttributeConfig:75 → Desc: 持有者释放大招后，刷新全部英雄技能冷却，一场战斗只能触发{0}次

Archived English associated with 其他技能_52_Desc: After the holder casts their Ultimate, all hero skill cooldowns are refreshed. Can only trigger {0} time(s) per battle.
Archived English associated with 装备词条_75_Desc: After the holder casts their Ultimate, all hero skill cooldowns are refreshed. Can only trigger {0} time(s) per battle.

### GD-047 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:52 → Desc: 持有者释放大招后，刷新全部英雄技能冷却。全队每场战斗共用{0}次触发机会，多名持有者不增加次数。
- loc:其他技能_52_Desc → cn: 持有者释放大招后，刷新全部英雄技能冷却，一场战斗只能触发{0}次

Archived English associated with 其他技能_52_Desc: After the holder casts their Ultimate, all hero skill cooldowns are refreshed. Can only trigger {0} time(s) per battle.
Archived English associated with 其他技能_52_Desc: After the holder casts their Ultimate, all hero skill cooldowns are refreshed. Can only trigger {0} time(s) per battle.

### GD-048 — current-skill-vs-archived-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:52 → Desc: 持有者释放大招后，刷新全部英雄技能冷却。全队每场战斗共用{0}次触发机会，多名持有者不增加次数。
- archive:skillData:52 → Desc: 持有者释放大招后，刷新全部英雄技能冷却，一场战斗只能触发{0}次

Archived English associated with 其他技能_52_Desc: After the holder casts their Ultimate, all hero skill cooldowns are refreshed. Can only trigger {0} time(s) per battle.
Archived English associated with 其他技能_52_Desc: After the holder casts their Ultimate, all hero skill cooldowns are refreshed. Can only trigger {0} time(s) per battle.

### GD-088 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:52 → Desc: 持有者释放大招后，刷新全部英雄技能冷却。全队每场战斗共用{0}次触发机会，多名持有者不增加次数。
- wiki:skillLevels:20000466:52 → Desc: 持有者释放大招后，刷新全部英雄技能冷却，一场战斗只能触发{0}次

Archived English associated with 其他技能_52_Desc: After the holder casts their Ultimate, all hero skill cooldowns are refreshed. Can only trigger {0} time(s) per battle.
Archived English associated with 其他技能_52_Desc: After the holder casts their Ultimate, all hero skill cooldowns are refreshed. Can only trigger {0} time(s) per battle.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:52",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "2",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000483: Meteor
Current name: 陨石. Review P1/Inferred: Meteor: basic attacks versus skill casts.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Compare the actual fired/resolved and skill-cast dispatch paths; identify which handler schedules Meteor.

### GD-053 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:66 → Desc: 释放技能时有{0}%概率触发陨石
- config:EquipAttributeConfig:7 → Desc: 普攻有{0}%概率触发陨石

Archived English associated with 其他技能_66_Desc: When casting a skill, there is a {0}% chance to trigger [Meteor].
Archived English associated with 装备词条_7_Desc: When casting a skill, there is a {0}% chance to trigger [Meteor].

### GD-054 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:66 → Desc: 释放技能时有{0}%概率触发陨石
- loc:其他技能_66_Desc → cn: 释放技能时有{0}%概率触发【陨石】

Archived English associated with 其他技能_66_Desc: When casting a skill, there is a {0}% chance to trigger [Meteor].
Archived English associated with 其他技能_66_Desc: When casting a skill, there is a {0}% chance to trigger [Meteor].

### GD-055 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:7 → Desc: 普攻有{0}%概率触发陨石
- loc:装备词条_7_Desc → cn: 释放技能时有{0}%概率触发【陨石】

Archived English associated with 装备词条_7_Desc: When casting a skill, there is a {0}% chance to trigger [Meteor].
Archived English associated with 装备词条_7_Desc: When casting a skill, there is a {0}% chance to trigger [Meteor].

### GD-091 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:66 → Desc: 释放技能时有{0}%概率触发陨石
- wiki:skillLevels:20000483:66 → Desc: 释放技能时有{0}%概率触发【陨石】

Archived English associated with 其他技能_66_Desc: When casting a skill, there is a {0}% chance to trigger [Meteor].
Archived English associated with 其他技能_66_Desc: When casting a skill, there is a {0}% chance to trigger [Meteor].

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:66",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "500",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.TryProcMeteorOnSkillCast entry0x970f80, instruction0x971045; WeaponSkillSpecialRuntime.TryProcMeteorOnSkillCast entry0x970f80, instruction0x971093; WeaponSkillSpecialRuntime.TryProcMeteorOnSkillCast entry0x970f80, instruction0x971363
Saved uses: None in the existing snapshot.

## 20000498: Blazing Sun
Current name: 烈阳. Review P1/Inferred: Sun changes Crit Damage in skill text but Crit Rate in linked affix text.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Read the actual modified effective stat pool on kill and its expiration, including tower eligibility.

### GD-067 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:212 → Desc: 持有者转变为火属性，击杀单位时，提升自身暴击伤害{0}%，持续{1}秒。防御塔持有者效果翻倍，持续时间翻倍。
- config:EquipAttributeConfig:1263 → Desc: 持有者转变为火属性，击杀单位时，提升自身暴击率{0}%，持续{1}秒。防御塔持有者效果翻倍，持续时间翻倍。

Archived English associated with 其他技能_212_Desc: The holder becomes Fire-type. On kill, the holder gains {0}% Crit Damage for {1} seconds. If held by a Turret, both the effect and duration are doubled.
Archived English associated with 装备词条_1263_Desc: The holder becomes Fire-type. On kill, the holder gains {0}% Crit Rate for {1} seconds. If held by a Turret, both the effect and duration are doubled.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:212",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "250",
      "EffectType2": "毫秒",
      "EffectParam2": "1000",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000512: Spellwarden
Current name: 御魔者. Review P1/Inferred: Spellwarden: archived parameter200000 versus packaged and loaded20000.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Verify the native parser and unit conversion before using a seconds/damage interpretation.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:226",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "毫秒",
      "EffectParam": "20000",
      "EffectType2": "固定",
      "EffectParam2": "2",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: PlannerTableCombatRuntime.GetSpellwardenCooldownSeconds entry0x845d50, instruction0x845d9d; PlannerTableCombatRuntime.GetSpellwardenCooldownSeconds entry0x845d50, instruction0x845dcf
Saved uses: None in the existing snapshot.

## 20000513: Summon Frenzy
Current name: 召唤狂化. Review P1/Inferred: Summon Frenzy affix localization describes summon count, while current linked skill/affix describes damage/HP/movement speed.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 6/10.
Next discriminator: Check localization-key routing and actual source group; then separately verify summon inheritance/state.

### GD-068 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:1277 → Desc: 强化全体召唤物{0}%伤害和生命和{1}%的移动速度
- loc:装备词条_1277_Desc → cn: 全体的召唤物数量+{0}

Archived English associated with 装备词条_1277_Desc: All allies' Summon count +{0}
Archived English associated with 装备词条_1277_Desc: All allies' Summon count +{0}

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:227",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "300",
      "EffectType2": "千分比",
      "EffectParam2": "500",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.GetSummonDamageAndHpPercentPoints entry0x95cc10, instruction0x95ce35; WeaponSkillSpecialRuntime.GetSummonDamageAndHpPercentPoints entry0x95cc10, instruction0x95cf8a
Saved uses: P1 Dragon Mom[1014] equip1Uid UIDe6563034a6ca4b359ca381f93a1d878b; P2 Flame Aide[1004] equip1Uid UID6eef5a2c3fa8439fbc66ef8d2df52978; P2 Dragon Mom[1014] equip1Uid UIDe6563034a6ca4b359ca381f93a1d878b; P2 King Shield[1028] equip1Uid UID6e90b924e982488f823b379bb89253cd; P2 Hive Queen[1030] equip1Uid UID81b4026b511e43999e7e5a831efa8d0b; P5 Flame Aide[1004] equip1Uid UID6eef5a2c3fa8439fbc66ef8d2df52978; P6 King Shield[1028] equip1Uid UID6eef5a2c3fa8439fbc66ef8d2df52978; P8 Archangel[3005] equip1Uid UIDd192daf0be284ce1a0721911be93612c; P8 King Shield[1028] equip1Uid UID6eef5a2c3fa8439fbc66ef8d2df52978; P10 Archangel[3005] equip1Uid UIDd192daf0be284ce1a0721911be93612c; P10 King Shield[1028] equip1Uid UID6eef5a2c3fa8439fbc66ef8d2df52978

## 20000514: Advanced Summoning
Current name: 高级召唤. Review P1/Inferred: Advanced Summoning affix localization describes damage/HP, while current linked skill/affix describes count/lifetime.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 6/10.
Next discriminator: Check localization-key routing. Do not swap numerical groups merely to fit the English descriptions.

### GD-069 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:1278 → Desc: 全体的召唤物数量+{0}，持续时间延长{1}秒
- loc:装备词条_1278_Desc → cn: 强化全体召唤物{0}%伤害和生命

Archived English associated with 装备词条_1278_Desc: All Summons gain +{0}% Damage and HP.
Archived English associated with 装备词条_1278_Desc: All Summons gain +{0}% Damage and HP.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:228",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "1",
      "EffectType2": "毫秒",
      "EffectParam2": "1000",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.GetGlobalSummonCountBonus entry0x959e20, instruction0x95a032; WeaponSkillSpecialRuntime.GetGlobalSummonCountBonus entry0x959e20, instruction0x95a1b3; WeaponSkillSpecialRuntime.GetSummonLifetimeExtraSeconds entry0x95d030, instruction0x95d085; WeaponSkillSpecialRuntime.GetSummonLifetimeExtraSeconds entry0x95d030, instruction0x95d0be
Saved uses: P1 War Giant[1031] equip2Uid UID4506d40c65d745459009f01898de045b; P2 Flame Aide[1004] equip2Uid UID369aaf02f1e44902acc9a771c07afd90; P2 King Shield[1028] equip2Uid UID9d222bceb37c41a392b6cd96ab3eb68e; P2 Hive Queen[1030] equip2Uid UID8a3b06abc6ab4065a3f7536fc29d3ea6; P2 War Giant[1031] equip2Uid UID9fa2a7af8a64426fab1be4bf75189309; P5 Flame Aide[1004] equip2Uid UID369aaf02f1e44902acc9a771c07afd90; P6 Frostbone[1012] equip2Uid UID369aaf02f1e44902acc9a771c07afd90; P6 King Shield[1028] equip2Uid UID8a3b06abc6ab4065a3f7536fc29d3ea6; P8 Archangel[3005] equip2Uid UID0a54fcd582964db682505e52919ddae8; P8 Frostbone[1012] equip2Uid UID369aaf02f1e44902acc9a771c07afd90; P10 Archangel[3005] equip2Uid UID0a54fcd582964db682505e52919ddae8

## 20000405: Earthshatter
Current name: 裂地之力. Review P2/Inferred: Earthshatter skill text adds a Physical-carrier doubled normal-AoE radius clause absent from affix.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 1/10.
Next discriminator: Record the actual carrier element and range-modifier path separately from damage.

### GD-002 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:4 → Desc: 持有者攻击将变为范围伤害；物理属性持有者的普攻伤害范围翻倍
- config:EquipAttributeConfig:46 → Desc: 持有者攻击将变为范围伤害

Archived English associated with 其他技能_4_Desc: The holder's attacks deal area damage. For Physical holders, the area of basic attacks is doubled.
Archived English associated with 装备词条_46_Desc: The holder's attacks become area attacks.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:4",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "",
      "EffectParam": "",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.TryProcEarthshatter entry0x96e030, instruction0x96e16a; WeaponSkillSpecialRuntime.TryProcEarthshatter entry0x96e030, instruction0x96e2bd
Saved uses: P1 Frostbone[1012] equip1Uid UID9b34040df15d44aca20258dca2361f77; P1 War Giant[1031] equip1Uid UIDa0b00251cba7448bbd1b0cc96fa50207

## 20000407: Phoenix Blaze
Current name: 凤虹流火. Review P2/Inferred: Flowing Flame: basic or skill direct hits and a final-damage-derived extra hit versus general attack double-hit wording.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Observe source/element/eligible direct context and extra damage source without extrapolating retriggers.

### GD-005 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:6 → Desc: 火属性持有者的普攻或技能直接命中造成伤害时，有{0}%概率追加一次伤害，追加伤害为本次最终伤害的{1}%。
- config:EquipAttributeConfig:63 → Desc: 火属性持有者攻击时有{0}%概率触发两次伤害，第二次伤害为第一次的{1}%。

Archived English associated with 其他技能_6_Desc: When a Fire-type holder deals direct damage with a basic attack or skill, there is a {0}% chance to deal one additional hit equal to {1}% of that hit's final damage.
Archived English associated with 装备词条_63_Desc: When a Fire holder attacks or casts a skill, it has a {0}% chance to deal Damage twice, with the second hit dealing {1}% of the first hit's damage.

### GD-006 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:63 → Desc: 火属性持有者攻击时有{0}%概率触发两次伤害，第二次伤害为第一次的{1}%。
- loc:装备词条_63_Desc → cn: 火属性持有者攻击或施法时有{0}%概率触发两次伤害，第二次伤害为第一次的{1}%。

Archived English associated with 装备词条_63_Desc: When a Fire holder attacks or casts a skill, it has a {0}% chance to deal Damage twice, with the second hit dealing {1}% of the first hit's damage.
Archived English associated with 装备词条_63_Desc: When a Fire holder attacks or casts a skill, it has a {0}% chance to deal Damage twice, with the second hit dealing {1}% of the first hit's damage.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:6",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "500",
      "EffectType2": "千分比",
      "EffectParam2": "2000",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000412: Frozen Spikes
Current name: 极寒冰刺. Review P2/Inferred: Frozen-target crit: all attacks against frozen targets versus only the first attack; archived skill and affix localization differ in opposite directions.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 9/10.
Next discriminator: Compare first/later hits during the same freeze, actual crit forcing and restoration contexts.

### GD-007 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:10 → Desc: 冰属性持有者攻击时有{0}%概率冻结目标{1}秒，对【冻结】的目标的攻击必然暴击。
- config:EquipAttributeConfig:48 → Desc: 冰属性持有者攻击时有{0}%概率冻结目标{1}秒，【冻结】的目标受到的第一次攻击必然暴击。

Archived English associated with 其他技能_10_Desc: When an Ice holder attacks, there is a {0}% chance to Freeze the target for {1} seconds. The first hit against a [Frozen] target is guaranteed to Crit.
Archived English associated with 装备词条_48_Desc: When an Ice holder attacks, it has a {0}% chance to freeze the target for {1} seconds. Attacks against [Frozen] targets always critically hit.

### GD-008 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:10 → Desc: 冰属性持有者攻击时有{0}%概率冻结目标{1}秒，对【冻结】的目标的攻击必然暴击。
- loc:其他技能_10_Desc → cn: 冰属性持有者攻击时有{0}%概率冰冻目标{1}秒，【冰冻】的目标受到的第一次攻击必然暴击。

Archived English associated with 其他技能_10_Desc: When an Ice holder attacks, there is a {0}% chance to Freeze the target for {1} seconds. The first hit against a [Frozen] target is guaranteed to Crit.
Archived English associated with 其他技能_10_Desc: When an Ice holder attacks, there is a {0}% chance to Freeze the target for {1} seconds. The first hit against a [Frozen] target is guaranteed to Crit.

### GD-009 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:48 → Desc: 冰属性持有者攻击时有{0}%概率冻结目标{1}秒，【冻结】的目标受到的第一次攻击必然暴击。
- loc:装备词条_48_Desc → cn: 冰属性持有者攻击时有{0}%概率冻结目标{1}秒，对【冻结】的目标的攻击必然暴击。

Archived English associated with 装备词条_48_Desc: When an Ice holder attacks, it has a {0}% chance to freeze the target for {1} seconds. Attacks against [Frozen] targets always critically hit.
Archived English associated with 装备词条_48_Desc: When an Ice holder attacks, it has a {0}% chance to freeze the target for {1} seconds. Attacks against [Frozen] targets always critically hit.

### GD-072 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:10 → Desc: 冰属性持有者攻击时有{0}%概率冻结目标{1}秒，对【冻结】的目标的攻击必然暴击。
- wiki:skillLevels:20000412:10 → Desc: 冰属性持有者攻击时有{0}%概率冰冻目标{1}秒，【冰冻】的目标受到的第一次攻击必然暴击。

Archived English associated with 其他技能_10_Desc: When an Ice holder attacks, there is a {0}% chance to Freeze the target for {1} seconds. The first hit against a [Frozen] target is guaranteed to Crit.
Archived English associated with 其他技能_10_Desc: When an Ice holder attacks, there is a {0}% chance to Freeze the target for {1} seconds. The first hit against a [Frozen] target is guaranteed to Crit.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:10",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "25",
      "EffectType2": "毫秒",
      "EffectParam2": "2000",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: P1 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97; P2 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97; P2 Frostbone[1012] equip1Uid UIDdd0e5157b2304abeab2339ed0c36e333; P3 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97; P4 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97; P6 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97; P6 Frostbone[1012] equip1Uid UID322b1085820a4ba7b7a38030570b9e61; P7 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97; P8 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97; P8 Frostbone[1012] equip1Uid UID322b1085820a4ba7b7a38030570b9e61; P9 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97; P10 Glacier[2002] equip1Uid UID0a9358db2ad848fbb437fbf6e89f5b97

## 20000418: Paralyzing Strike
Current name: 麻痹打击. Review P2/Inferred: Paralyzing Strike current text includes vulnerability amount/duration omitted from archived localization.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 5/10.
Next discriminator: Separate application eligibility, vulnerability multiplier and duration; text omission is not proof of absence.

### GD-012 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:13 → Desc: 持有者攻击【感电】单位时有{0}%概率触发【麻痹】，使目标无法行动且受到伤害增加{1}%，持续{2}秒。
- loc:其他技能_13_Desc → cn: 持有者攻击【感电】单位时有{0}%概率触发【麻痹】。

Archived English associated with 其他技能_13_Desc: When attacking [Electrified] targets, the holder has a {0}% chance to inflict [Paralysis].
Archived English associated with 其他技能_13_Desc: When attacking [Electrified] targets, the holder has a {0}% chance to inflict [Paralysis].

### GD-013 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:26 → Desc: 持有者攻击【感电】单位时有{0}%概率触发【麻痹】，使目标无法行动且受到伤害增加{1}%，持续{2}秒。
- loc:装备词条_26_Desc → cn: 持有者攻击【感电】单位时有{0}%概率触发【麻痹】。

Archived English associated with 装备词条_26_Desc: When attacking [Electrified] targets, the holder has a {0}% chance to inflict [Paralysis].
Archived English associated with 装备词条_26_Desc: When attacking [Electrified] targets, the holder has a {0}% chance to inflict [Paralysis].

### GD-074 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:13 → Desc: 持有者攻击【感电】单位时有{0}%概率触发【麻痹】，使目标无法行动且受到伤害增加{1}%，持续{2}秒。
- wiki:skillLevels:20000418:13 → Desc: 持有者攻击【感电】单位时有{0}%概率触发【麻痹】。

Archived English associated with 其他技能_13_Desc: When attacking [Electrified] targets, the holder has a {0}% chance to inflict [Paralysis].
Archived English associated with 其他技能_13_Desc: When attacking [Electrified] targets, the holder has a {0}% chance to inflict [Paralysis].

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:13",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "100",
      "EffectType2": "千分比",
      "EffectParam2": "300",
      "EffectType3": "毫秒",
      "EffectParam3": "2000"
    }
  }
]
```
Native literal candidates: WeaponSkillParalysisStrike20000418.TryProcOnNormalAttackResolved entry0x991390, instruction0x99145d; WeaponSkillParalysisStrike20000418.TryProcOnNormalAttackResolved entry0x991390, instruction0x99148f
Saved uses: P1 Drum Cats[1007] equip1Uid UID56bd6aef00f647d888bc03724c8a69cf; P1 Solar[2013] equip1Uid UID848fc02f7dd147099762be2db5cd17f6; P3 Drum Cats[1007] equip1Uid UID21b1f871a1924169bded4865998424b7; P4 Archangel[3005] equip1Uid UID848fc02f7dd147099762be2db5cd17f6; P4 King Shield[1028] equip1Uid UID3f32f587b3ed458c91d4739f2158d95b; P6 Drum Cats[1007] equip1Uid UID21b1f871a1924169bded4865998424b7; P8 Drum Cats[1007] equip1Uid UID21b1f871a1924169bded4865998424b7

## 20000421: High Voltage Field
Current name: 高压电场. Review P2/Inferred: High Voltage Field damage placeholder is{1} in current skill but{2} in affix/archived export.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 2/10.
Next discriminator: Verify formatter binding and native parameter selection rather than rendering with guessed indices.

### GD-018 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; placeholder-index-difference; mechanicResolution=Unverified.
- config:OtherSkillConfig:16 → Desc: 持有者攻击时，有{0}%概率对目标敌人释放一次小型的雷击，造成范围攻击力*{1}%的雷属性伤害。
- config:EquipAttributeConfig:50 → Desc: 持有者攻击时，有{0}%概率对目标敌人释放一次小型的雷击，造成范围攻击力*{2}%的雷属性伤害。

Archived English associated with 其他技能_16_Desc: When the holder attacks, there is a {0}% chance to call down a small lightning strike on the target, dealing Thunder Damage equal to {2}% Attack in an area.
Archived English associated with 装备词条_50_Desc: When the holder attacks, there is a {0}% chance to call down a small lightning strike on the target, dealing Thunder Damage equal to {2}% Attack in an area.

### GD-019 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; placeholder-index-difference; mechanicResolution=Unverified.
- config:OtherSkillConfig:16 → Desc: 持有者攻击时，有{0}%概率对目标敌人释放一次小型的雷击，造成范围攻击力*{1}%的雷属性伤害。
- loc:其他技能_16_Desc → cn: 持有者攻击时，有{0}%概率对目标敌人释放一次小型的雷击，造成范围攻击力*{2}%的雷属性伤害。

Archived English associated with 其他技能_16_Desc: When the holder attacks, there is a {0}% chance to call down a small lightning strike on the target, dealing Thunder Damage equal to {2}% Attack in an area.
Archived English associated with 其他技能_16_Desc: When the holder attacks, there is a {0}% chance to call down a small lightning strike on the target, dealing Thunder Damage equal to {2}% Attack in an area.

### GD-020 — current-skill-vs-archived-export
Classification: Confirmed as a saved-text difference; placeholder-index-difference; mechanicResolution=Unverified.
- config:OtherSkillConfig:16 → Desc: 持有者攻击时，有{0}%概率对目标敌人释放一次小型的雷击，造成范围攻击力*{1}%的雷属性伤害。
- archive:skillData:16 → Desc: 持有者攻击时，有{0}%概率对目标敌人释放一次小型的雷击，造成范围攻击力*{2}%的雷属性伤害。

Archived English associated with 其他技能_16_Desc: When the holder attacks, there is a {0}% chance to call down a small lightning strike on the target, dealing Thunder Damage equal to {2}% Attack in an area.
Archived English associated with 其他技能_16_Desc: When the holder attacks, there is a {0}% chance to call down a small lightning strike on the target, dealing Thunder Damage equal to {2}% Attack in an area.

### GD-080 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; placeholder-index-difference; mechanicResolution=Unverified.
- config:OtherSkillConfig:16 → Desc: 持有者攻击时，有{0}%概率对目标敌人释放一次小型的雷击，造成范围攻击力*{1}%的雷属性伤害。
- wiki:skillLevels:20000421:16 → Desc: 持有者攻击时，有{0}%概率对目标敌人释放一次小型的雷击，造成范围攻击力*{2}%的雷属性伤害。

Archived English associated with 其他技能_16_Desc: When the holder attacks, there is a {0}% chance to call down a small lightning strike on the target, dealing Thunder Damage equal to {2}% Attack in an area.
Archived English associated with 其他技能_16_Desc: When the holder attacks, there is a {0}% chance to call down a small lightning strike on the target, dealing Thunder Damage equal to {2}% Attack in an area.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:16",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "300",
      "EffectType2": "千分比",
      "EffectParam2": "1000",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.TryProcHighVoltageField entry0x96f7a0, instruction0x96f8f5; WeaponSkillSpecialRuntime.TryProcHighVoltageField entry0x96f7a0, instruction0x96f983
Saved uses: P1 Annih Beam[6003] equip1Uid UIDa7ddf2ea078c4bfba46e8b3e07263af3; P3 Zeus[3003] equip1Uid UID78d0aa622884486782d7b85ed955f0eb

## 20000428: Rapid Fire
Current name: 连射. Review P2/Inferred: Rapid Fire: weighted1–5 combo count versus chance to chain and diminishing damage.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 10/10.
Next discriminator: Distinguish internal combo count from self-recursive proc checks; native references here are candidates, not a resolution.

### GD-024 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:21 → Desc: 每次普攻时有一定概率发动1-5次连击，次数越高，概率越低。
- config:EquipAttributeConfig:51 → Desc: 攻击有{0}%概率瞬间发动连续攻击，可连续触发，每次伤害递减{1}%。（最多连续触发5次）

Archived English associated with 其他技能_21_Desc: Each basic attack has a chance to trigger 1–5 consecutive attacks. Longer chains are less likely.
Archived English associated with 装备词条_51_Desc: Attacks have a {0}% chance to instantly trigger another attack. This effect can chain up to 5 times, with each consecutive hit dealing {1}% less damage.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:21",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "300",
      "EffectType2": "千分比",
      "EffectParam2": "0",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.TryProcRapidFire entry0x971bf0, instruction0x971dcf; WeaponSkillSpecialRuntime.TryProcRapidFire entry0x971bf0, instruction0x971e09; WeaponSkillSpecialRuntime.TryProcRapidFire entry0x971bf0, instruction0x971e97; <CoRapidFire>d__322.MoveNext entry0x987850, instruction0x987b66
Saved uses: P1 Time Bard[1006] equip1Uid UID1870e7386a8f4ae4b83cdee8d85c5bb8; P1 Cat DJ[1009] equip1Uid UID9bed26d172b94bc2996c016febe53374; P1 Cat Caster[1008] equip1Uid UIDe8c25e5db4c04025b01e0149258b47ff; P2 Time Bard[1006] equip1Uid UID1870e7386a8f4ae4b83cdee8d85c5bb8; P2 Hen Gen[1018] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1; P3 Time Bard[1006] equip1Uid UID1870e7386a8f4ae4b83cdee8d85c5bb8; P3 Hen Gen[1018] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1; P4 Hen Gen[1018] equip1Uid UIDe8c25e5db4c04025b01e0149258b47ff; P4 Forger[1032] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1; P5 Hen Gen[1018] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1; P6 Hen Gen[1018] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1; P7 Hen Gen[1018] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1; P8 Hen Gen[1018] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1; P9 Hen Gen[1018] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1; P10 Hen Gen[1018] equip1Uid UIDc8567449f63c48eabe8577c3639cf2e1

## 20000430: Automaton Core
Current name: 自动机心. Review P2/Inferred: Auto Core uses{0} in skill chance text but{1} in archived localization.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 10/10.
Next discriminator: Verify description formatter arguments; do not infer activation probability or ignore ICD/cast guards.

### GD-025 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; placeholder-index-difference; mechanicResolution=Unverified.
- config:OtherSkillConfig:23 → Desc: 攻击有{0}%概率，额外自动释放一次持有者的技能。
- loc:其他技能_23_Desc → cn: 攻击有{1}%概率，额外自动释放一次持有者的技能。

Archived English associated with 其他技能_23_Desc: Attacks have a {1}% chance to automatically cast the holder's skill once.
Archived English associated with 其他技能_23_Desc: Attacks have a {1}% chance to automatically cast the holder's skill once.

### GD-081 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; placeholder-index-difference; mechanicResolution=Unverified.
- config:OtherSkillConfig:23 → Desc: 攻击有{0}%概率，额外自动释放一次持有者的技能。
- wiki:skillLevels:20000430:23 → Desc: 攻击有{1}%概率，额外自动释放一次持有者的技能。

Archived English associated with 其他技能_23_Desc: Attacks have a {1}% chance to automatically cast the holder's skill once.
Archived English associated with 其他技能_23_Desc: Attacks have a {1}% chance to automatically cast the holder's skill once.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:23",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "80",
      "EffectType2": "千分比",
      "EffectParam2": "100",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.TryProcAutoCore entry0x96d160, instruction0x96d241; WeaponSkillSpecialRuntime.TryProcAutoCore entry0x96d160, instruction0x96d2c5
Saved uses: P1 Frostbone[1012] equip2Uid UIDbeaf71e2a56245b79348eaa9f2580b33; P1 Dragon Mom[1014] equip2Uid UID1676d2d0b6ec4fe6ae25c01595fdf44f; P2 Frostbone[1012] equip2Uid UIDbeaf71e2a56245b79348eaa9f2580b33; P2 Dragon Mom[1014] equip2Uid UID1676d2d0b6ec4fe6ae25c01595fdf44f; P2 Ice Angel[1011] equip2Uid UID20198db9b4d64637a8f96f08608addc7; P3 Red Rose[1024] equip2Uid UID9b33e61fbbb94b289336af015b1a6236; P3 Time Bard[1006] equip2Uid UID602f0db4c4214a7aa9de4a88c5e5d8b8; P3 Ice Angel[1011] equip2Uid UID20198db9b4d64637a8f96f08608addc7; P4 Time Bard[1006] equip2Uid UID9b33e61fbbb94b289336af015b1a6236; P4 Forger[1032] equip2Uid UID20198db9b4d64637a8f96f08608addc7; P5 Blaze[2001] equip2Uid UID20198db9b4d64637a8f96f08608addc7; P5 Fire Tree[2008] equip2Uid UID9b33e61fbbb94b289336af015b1a6236; P5 Time Bard[1006] equip2Uid UID602f0db4c4214a7aa9de4a88c5e5d8b8; P6 Ice Spike Gun[6004] equip2Uid UID9b33e61fbbb94b289336af015b1a6236; P6 Cryomancer[1010] equip2Uid UID1676d2d0b6ec4fe6ae25c01595fdf44f; P6 Ice Angel[1011] equip2Uid UID20198db9b4d64637a8f96f08608addc7; P6 Frost Gun[1013] equip2Uid UIDbeaf71e2a56245b79348eaa9f2580b33; P6 Time Bard[1006] equip2Uid UID602f0db4c4214a7aa9de4a88c5e5d8b8; P7 Time Bard[1006] equip2Uid UID9b33e61fbbb94b289336af015b1a6236; P7 Ice Angel[1011] equip2Uid UID20198db9b4d64637a8f96f08608addc7; P8 Time Bard[1006] equip2Uid UID20198db9b4d64637a8f96f08608addc7; P9 Time Bard[1006] equip2Uid UID20198db9b4d64637a8f96f08608addc7; P10 Time Bard[1006] equip2Uid UID20198db9b4d64637a8f96f08608addc7

## 20000435: Corrosive Domain
Current name: 腐蚀领域. Review P2/Inferred: Corrosive Domain shifts placeholder indices in affix; localization says all damage types while raw text says elements.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 8/10.
Next discriminator: Verify formatter argument order and actual affected resistance fields, preserving all template variants.

### GD-028 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; placeholder-index-difference; mechanicResolution=Unverified.
- config:OtherSkillConfig:27 → Desc: 毒属性持有者的攻击会降低目标所有元素伤害的抗性{0}%，持续{1}秒
- config:EquipAttributeConfig:31 → Desc: 毒属性持有者的攻击会降低目标所有元素伤害的抗性{1}%，持续{2}秒

Archived English associated with 其他技能_27_Desc: The Poison holder's attacks reduce the target's resistance to all types of damage by {0}% for {1} seconds.
Archived English associated with 装备词条_31_Desc: A Poison holder's attacks reduce the target's resistance to all Elemental Damage by {1}% for {2} seconds.

### GD-029 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:27 → Desc: 毒属性持有者的攻击会降低目标所有元素伤害的抗性{0}%，持续{1}秒
- loc:其他技能_27_Desc → cn: 毒属性持有者的攻击会降低目标所有属性伤害的抗性{0}%，持续{1}秒

Archived English associated with 其他技能_27_Desc: The Poison holder's attacks reduce the target's resistance to all types of damage by {0}% for {1} seconds.
Archived English associated with 其他技能_27_Desc: The Poison holder's attacks reduce the target's resistance to all types of damage by {0}% for {1} seconds.

### GD-030 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:31 → Desc: 毒属性持有者的攻击会降低目标所有元素伤害的抗性{1}%，持续{2}秒
- loc:装备词条_31_Desc → cn: 毒属性持有者的攻击会降低目标所有属性伤害的抗性{1}%，持续{2}秒

Archived English associated with 装备词条_31_Desc: A Poison holder's attacks reduce the target's resistance to all Elemental Damage by {1}% for {2} seconds.
Archived English associated with 装备词条_31_Desc: A Poison holder's attacks reduce the target's resistance to all Elemental Damage by {1}% for {2} seconds.

### GD-082 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:27 → Desc: 毒属性持有者的攻击会降低目标所有元素伤害的抗性{0}%，持续{1}秒
- wiki:skillLevels:20000435:27 → Desc: 毒属性持有者的攻击会降低目标所有属性伤害的抗性{0}%，持续{1}秒

Archived English associated with 其他技能_27_Desc: The Poison holder's attacks reduce the target's resistance to all types of damage by {0}% for {1} seconds.
Archived English associated with 其他技能_27_Desc: The Poison holder's attacks reduce the target's resistance to all types of damage by {0}% for {1} seconds.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:27",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "150",
      "EffectType2": "毫秒",
      "EffectParam2": "2000",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.TryOnNormalAttackFired entry0x96be80, instruction0x96c2d1; WeaponSkillSpecialRuntime.TryOnNormalAttackFired entry0x96be80, instruction0x96c32d; WeaponSkillSpecialRuntime.TryOnNormalAttackFired entry0x96be80, instruction0x96c355; WeaponSkillSpecialRuntime.TryOnNormalAttackFired entry0x96be80, instruction0x96c384
Saved uses: P1 Red Rose[1024] equip1Uid UIDe1224347dc9145b59e637c96ac1952bb; P3 Red Rose[1024] equip1Uid UID7b067b0b1455456d974c2f7d5857c2a9; P4 Red Rose[1024] equip1Uid UID7b067b0b1455456d974c2f7d5857c2a9; P5 Red Rose[1024] equip1Uid UID7b067b0b1455456d974c2f7d5857c2a9; P7 Red Rose[1024] equip1Uid UID7b067b0b1455456d974c2f7d5857c2a9; P8 Red Rose[1024] equip1Uid UID7b067b0b1455456d974c2f7d5857c2a9; P9 Red Rose[1024] equip1Uid UID7b067b0b1455456d974c2f7d5857c2a9; P10 Red Rose[1024] equip1Uid UID7b067b0b1455456d974c2f7d5857c2a9

## 20000458: Instant Cooldown
Current name:  瞬制冷却 . Review P2/Inferred: Instant Cooling: a timed double-damage window, longer for Lightning holders, versus only the next normal attack.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Observe window state, eligible normal hits and expiration for Lightning/non-Lightning carriers.

### GD-040 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:45 → Desc: 持有者释放技能后，普通攻击必定造成双倍伤害，持续{0}秒；若持有者为雷属性，则持续{1}秒。
- config:EquipAttributeConfig:60 → Desc:  施放技能后，下一次普通攻击必定造成双倍伤害。 

Archived English associated with 其他技能_45_Desc: After the holder casts a skill, its basic attacks deal double damage for {0} seconds, or {1} seconds if the holder deals Thunder Damage.
Archived English associated with 装备词条_60_Desc: After casting a skill, the holder's next basic attack is guaranteed to deal double damage.

### GD-041 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:EquipAttributeConfig:60 → Desc:  施放技能后，下一次普通攻击必定造成双倍伤害。 
- loc:装备词条_60_Desc → cn: 施放技能后，下一次普通攻击必定造成双倍伤害。

Archived English associated with 装备词条_60_Desc: After casting a skill, the holder's next basic attack is guaranteed to deal double damage.
Archived English associated with 装备词条_60_Desc: After casting a skill, the holder's next basic attack is guaranteed to deal double damage.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:45",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "毫秒",
      "EffectParam": "1000",
      "EffectType2": "毫秒",
      "EffectParam2": "2000",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.BeginWeaponAttack entry0x9540b0, instruction0x954210
Saved uses: None in the existing snapshot.

## 20000492: Poison Mist Boost
Current name: 毒雾强化. Review P2/Inferred: Poison Cloud enhancement: increase by N versus raise to N.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Record pre/post stack-cap state; raw parameter1 does not determine the interpretation.

### GD-056 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:75 → Desc: 全体毒雾的中毒叠加层数提升{0}层
- config:EquipAttributeConfig:22 → Desc: 全体毒雾的中毒叠加层数提升至{0}层

Archived English associated with 其他技能_75_Desc: Max [Poison] stacks applied by Poison Mist increased to {0}.
Archived English associated with 装备词条_22_Desc: Max [Poison] stacks applied by Poison Mist increased to {0}.

### GD-057 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:75 → Desc: 全体毒雾的中毒叠加层数提升{0}层
- loc:其他技能_75_Desc → cn: 全体毒雾的【中毒】叠加层数提升{0}层

Archived English associated with 其他技能_75_Desc: Max [Poison] stacks applied by Poison Mist increased to {0}.
Archived English associated with 其他技能_75_Desc: Max [Poison] stacks applied by Poison Mist increased to {0}.

### GD-058 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:22 → Desc: 全体毒雾的中毒叠加层数提升至{0}层
- loc:装备词条_22_Desc → cn: 全体毒雾的【中毒】叠加层数提升{0}层

Archived English associated with 装备词条_22_Desc: Max [Poison] stacks applied by Poison Mist increased to {0}.
Archived English associated with 装备词条_22_Desc: Max [Poison] stacks applied by Poison Mist increased to {0}.

### GD-092 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:75 → Desc: 全体毒雾的中毒叠加层数提升{0}层
- wiki:skillLevels:20000492:75 → Desc: 全体毒雾的【中毒】叠加层数提升{0}层

Archived English associated with 其他技能_75_Desc: Max [Poison] stacks applied by Poison Mist increased to {0}.
Archived English associated with 其他技能_75_Desc: Max [Poison] stacks applied by Poison Mist increased to {0}.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:75",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "1",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000515: Lingering Dream
Current name: 残梦. Review P2/Inferred: Remnant Dream wording differs between increasing poison stacks and explicitly increasing the maximum; retention wording also varies.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 4/10.
Next discriminator: Record cap, current stacks and retained stacks under actual detonation.

### GD-070 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:229 → Desc: 全体的【中毒】层数提升{0}，且持有者引爆时，会保留一半【中毒】层数。
- loc:其他技能_229_Desc → cn: 提高全场【中毒】层数上限{0}层；持有者引爆时，保留一半【中毒】层数

Archived English associated with 其他技能_229_Desc: Increases the maximum number of [Poison] stacks by {0} across the battlefield. When the holder detonates [Poison], half of the [Poison] stacks are retained.
Archived English associated with 其他技能_229_Desc: Increases the maximum number of [Poison] stacks by {0} across the battlefield. When the holder detonates [Poison], half of the [Poison] stacks are retained.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:229",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "5",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: P5 Toxic Blood[3004] equip2Uid UID943f934c901e4ba59f255876da8c4000; P5 Shaman[1025] equip2Uid UID301243d1ffe94c33b8633db33c7a4563; P5 Toxmaster[1003] equip2Uid UID8ea57a603488431a8152bc02f46d350b; P7 Toxic Blood[3004] equip2Uid UID943f934c901e4ba59f255876da8c4000; P7 Toxmaster[1003] equip2Uid UID8ea57a603488431a8152bc02f46d350b; P7 Shaman[1025] equip2Uid UID301243d1ffe94c33b8633db33c7a4563; P9 Toxic Blood[3004] equip2Uid UID943f934c901e4ba59f255876da8c4000; P9 Shaman[1025] equip2Uid UID301243d1ffe94c33b8633db33c7a4563; P10 Shaman[1025] equip2Uid UID301243d1ffe94c33b8633db33c7a4563

## 20000401: Sacrificial Pact
Current name: 献祭契约. Review P3/Inferred: Sacrifice Pact uses attack increase versus attack plus notation.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Retain the raw strings; no mechanical incompatibility is established by this notation change.

### GD-001 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:1 → Desc: 城堡每受到{0}次伤害，装备者的攻击力提升{1}%，持续{2}秒，可无限叠加。
- config:EquipAttributeConfig:35 → Desc: 城堡每受到{0}次伤害，装备者的攻击力+{1}%，持续{2}秒，可无限叠加。

Archived English associated with 其他技能_1_Desc: Each time the Castle takes {0} hits, the holder gains {1}% Attack for {2} seconds. No stack limit.
Archived English associated with 装备词条_35_Desc: Every time the Castle takes {0} hits, the holder gains +{1}% Attack for {2}s. No stack limit.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:1",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "2",
      "EffectType2": "千分比",
      "EffectParam2": "10",
      "EffectType3": "毫秒",
      "EffectParam3": "10000"
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000406: Blood Pact
Current name: 血祭契约. Review P3/Inferred: Blood Pact uses placeholders in current text versus fixed values in localization; plus/increase wording differs.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Verify formatter outputs and configured/native values; keep literal numbers as archived claims.

### GD-003 — current-skill-vs-linked-affix
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:5 → Desc: 每次攻击时，会扣除城堡{0}%的生命值，但是攻击力提升{1}%，攻击速度提升{1}%，生命值最多可以降低至{2}%
- config:EquipAttributeConfig:24 → Desc: 每次攻击时，会扣除城堡{0}%的生命值，但是攻击力+{1}%，攻击速度提升{1}%，生命值最多可以降低至{2}%

Archived English associated with 其他技能_5_Desc: Attack increases by 100% and Attack Speed increases by 100%, but each attack consumes 0.1% of the Castle's HP. The Castle's HP cannot drop below 50%.
Archived English associated with 装备词条_24_Desc: Each attack consumes {0}% of the Castle's HP, but increases Attack by {1}% and Attack Speed by {1}%. HP can be reduced to a minimum of {2}%.

### GD-004 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:5 → Desc: 每次攻击时，会扣除城堡{0}%的生命值，但是攻击力提升{1}%，攻击速度提升{1}%，生命值最多可以降低至{2}%
- loc:其他技能_5_Desc → cn: 攻击力提升100%,攻击速度提升100%,但是每次攻击时,会扣除城堡0.1%的生命值,生命值最多可以降低至50%

Archived English associated with 其他技能_5_Desc: Attack increases by 100% and Attack Speed increases by 100%, but each attack consumes 0.1% of the Castle's HP. The Castle's HP cannot drop below 50%.
Archived English associated with 其他技能_5_Desc: Attack increases by 100% and Attack Speed increases by 100%, but each attack consumes 0.1% of the Castle's HP. The Castle's HP cannot drop below 50%.

### GD-071 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:5 → Desc: 每次攻击时，会扣除城堡{0}%的生命值，但是攻击力提升{1}%，攻击速度提升{1}%，生命值最多可以降低至{2}%
- wiki:skillLevels:20000406:5 → Desc: 攻击力提升100%,攻击速度提升100%,但是每次攻击时,会扣除城堡0.1%的生命值,生命值最多可以降低至50%

Archived English associated with 其他技能_5_Desc: Attack increases by 100% and Attack Speed increases by 100%, but each attack consumes 0.1% of the Castle's HP. The Castle's HP cannot drop below 50%.
Archived English associated with 其他技能_5_Desc: Attack increases by 100% and Attack Speed increases by 100%, but each attack consumes 0.1% of the Castle's HP. The Castle's HP cannot drop below 50%.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:5",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "1",
      "EffectType2": "千分比",
      "EffectParam2": "1000",
      "EffectType3": "千分比",
      "EffectParam3": "500"
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000413: Absolute Zero Domain
Current name: 零度领域. Review P3/Inferred: Freeze status uses different Chinese labels in localization.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 2/10.
Next discriminator: Use buff/numeric IDs to determine whether this is only naming; do not merge statuses based on translation.

### GD-010 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:11 → Desc: 每隔{0}秒，持有者自动使距离城堡最近的{1}名敌人【冻结】{2}秒。
- loc:其他技能_11_Desc → cn: 每隔{0}秒，持有者自动使距离城堡最近的{1}名敌人【冰冻】{2}秒。

Archived English associated with 其他技能_11_Desc: Every {0} seconds, the holder automatically applies [Freeze] the {1} enemies closest to the Castle for {2} seconds.
Archived English associated with 其他技能_11_Desc: Every {0} seconds, the holder automatically applies [Freeze] the {1} enemies closest to the Castle for {2} seconds.

### GD-011 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:39 → Desc: 每隔{0}秒，持有者自动使距离城堡最近的{1}名敌人【冻结】{2}秒。
- loc:装备词条_39_Desc → cn: 每隔{0}秒，持有者自动使距离城堡最近的{1}名敌人【冰冻】{2}秒。

Archived English associated with 装备词条_39_Desc: Every {0} seconds, the holder automatically applies [Freeze] the {1} enemies closest to the Castle for {2} seconds.
Archived English associated with 装备词条_39_Desc: Every {0} seconds, the holder automatically applies [Freeze] the {1} enemies closest to the Castle for {2} seconds.

### GD-073 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:11 → Desc: 每隔{0}秒，持有者自动使距离城堡最近的{1}名敌人【冻结】{2}秒。
- wiki:skillLevels:20000413:11 → Desc: 每隔{0}秒，持有者自动使距离城堡最近的{1}名敌人【冰冻】{2}秒。

Archived English associated with 其他技能_11_Desc: Every {0} seconds, the holder automatically applies [Freeze] the {1} enemies closest to the Castle for {2} seconds.
Archived English associated with 其他技能_11_Desc: Every {0} seconds, the holder automatically applies [Freeze] the {1} enemies closest to the Castle for {2} seconds.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:11",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "毫秒",
      "EffectParam": "5000",
      "EffectType2": "固定",
      "EffectParam2": "10",
      "EffectType3": "毫秒",
      "EffectParam3": "2000"
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: P3 Drum Cats[1007] equip2Uid UIDf6ccd215e43c412eb31cff447dcad348; P6 Drum Cats[1007] equip2Uid UIDf6ccd215e43c412eb31cff447dcad348

## 20000431: Corpse Explosion
Current name: 尸爆术. Review P3/Inferred: Corpse Explosion has incomplete punctuation and different boss wording.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Do not treat repaired punctuation as native boss-cap verification.

### GD-026 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:24 → Desc: 毒属性持有者击杀敌人时，爆炸对周围敌人造成最大生命值{0}%的真实伤害。（boss为{1}%
- loc:其他技能_24_Desc → cn: 毒属性持有者击杀敌人时，爆炸对周围敌人造成最大生命值{0}%的真实伤害。（首领为{1}%）

Archived English associated with 其他技能_24_Desc: When a Poison holder kills an enemy, the explosion deals True Damage equal to {0}% of each nearby enemy's Max HP. (Bosses: {1}%)
Archived English associated with 其他技能_24_Desc: When a Poison holder kills an enemy, the explosion deals True Damage equal to {0}% of each nearby enemy's Max HP. (Bosses: {1}%)

### GD-027 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:52 → Desc: 毒属性持有者击杀敌人时，爆炸对周围敌人造成最大生命值{0}%的真实伤害。（boss为{1}%
- loc:装备词条_52_Desc → cn: 毒属性持有者击杀敌人时，爆炸对周围敌人造成最大生命值{0}%的真实伤害。（首领为{1}%）

Archived English associated with 装备词条_52_Desc: When a Poison holder kills an enemy, the explosion deals True Damage equal to {0}% of each nearby enemy's Max HP. (Bosses: {1}%)
Archived English associated with 装备词条_52_Desc: When a Poison holder kills an enemy, the explosion deals True Damage equal to {0}% of each nearby enemy's Max HP. (Bosses: {1}%)

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:24",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "100",
      "EffectType2": "千分比",
      "EffectParam2": "10",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000450: Molten Core
Current name:  熔火核心 . Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-034 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:39 → Desc:  攻击时，若目标身上带有【减速】或【冰冻】或【寒冷】效果，则立即将其移除并造成攻击力*{0}%的火属性伤害。 
- loc:其他技能_39_Desc → cn: 攻击时，若目标身上带有【减速】或【冰冻】或【寒冷】效果，则立即将其移除并造成攻击力*{0}%的火属性伤害。

Archived English associated with 其他技能_39_Desc: When attacking a target affected by [Slow], [Freeze], or [Chill], remove the effect immediately and deal Fire Damage equal to {0}% of Attack.
Archived English associated with 其他技能_39_Desc: When attacking a target affected by [Slow], [Freeze], or [Chill], remove the effect immediately and deal Fire Damage equal to {0}% of Attack.

### GD-035 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:EquipAttributeConfig:67 → Desc:  攻击时，若目标身上带有【减速】或【冰冻】或【寒冷】效果，则立即将其移除并造成攻击力*{0}%的火属性伤害。 
- loc:装备词条_67_Desc → cn: 攻击时，若目标身上带有【减速】或【冰冻】或【寒冷】效果，则立即将其移除并造成攻击力*{0}%的火属性伤害。

Archived English associated with 装备词条_67_Desc: When attacking a target affected by [Slow], [Freeze], or [Chill], remove the effect immediately and deal Fire Damage equal to {0}% of Attack.
Archived English associated with 装备词条_67_Desc: When attacking a target affected by [Slow], [Freeze], or [Chill], remove the effect immediately and deal Fire Damage equal to {0}% of Attack.

### GD-084 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:39 → Desc:  攻击时，若目标身上带有【减速】或【冰冻】或【寒冷】效果，则立即将其移除并造成攻击力*{0}%的火属性伤害。 
- wiki:skillLevels:20000450:39 → Desc: 攻击时，若目标身上带有【减速】或【冰冻】或【寒冷】效果，则立即将其移除并造成攻击力*{0}%的火属性伤害。

Archived English associated with 其他技能_39_Desc: When attacking a target affected by [Slow], [Freeze], or [Chill], remove the effect immediately and deal Fire Damage equal to {0}% of Attack.
Archived English associated with 其他技能_39_Desc: When attacking a target affected by [Slow], [Freeze], or [Chill], remove the effect immediately and deal Fire Damage equal to {0}% of Attack.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:39",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "1000",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000454: Frost Nova
Current name:  冰霜新星 . Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-038 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:43 → Desc:  每攻击{0}次，下一次攻击会对以目标为中心的小范围造成攻击力*{1}%的冰属性伤害并施加【寒冷】。 
- loc:其他技能_43_Desc → cn: 每攻击{0}次，下一次攻击会对以目标为中心的小范围造成攻击力*{1}%的冰属性伤害并施加【寒冷】。

Archived English associated with 其他技能_43_Desc: After every {0} attacks, the next attack deals Ice Damage equal to {1}% Attack in a small area around the target and inflicts [Chill].
Archived English associated with 其他技能_43_Desc: After every {0} attacks, the next attack deals Ice Damage equal to {1}% Attack in a small area around the target and inflicts [Chill].

### GD-039 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:EquipAttributeConfig:68 → Desc:  每攻击{0}次，下一次攻击会对以目标为中心的小范围造成攻击力*{1}%的冰属性伤害并施加【寒冷】。 
- loc:装备词条_68_Desc → cn: 每攻击{0}次，下一次攻击会对以目标为中心的小范围造成攻击力*{1}%的冰属性伤害并施加【寒冷】。

Archived English associated with 装备词条_68_Desc: After every {0} attacks, the next attack deals Ice Damage equal to {1}% Attack in a small area around the target and inflicts [Chill].
Archived English associated with 装备词条_68_Desc: After every {0} attacks, the next attack deals Ice Damage equal to {1}% Attack in a small area around the target and inflicts [Chill].

### GD-086 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:43 → Desc:  每攻击{0}次，下一次攻击会对以目标为中心的小范围造成攻击力*{1}%的冰属性伤害并施加【寒冷】。 
- wiki:skillLevels:20000454:43 → Desc: 每攻击{0}次，下一次攻击会对以目标为中心的小范围造成攻击力*{1}%的冰属性伤害并施加【寒冷】。

Archived English associated with 其他技能_43_Desc: After every {0} attacks, the next attack deals Ice Damage equal to {1}% Attack in a small area around the target and inflicts [Chill].
Archived English associated with 其他技能_43_Desc: After every {0} attacks, the next attack deals Ice Damage equal to {1}% Attack in a small area around the target and inflicts [Chill].

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:43",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "5",
      "EffectType2": "千分比",
      "EffectParam2": "150",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillSpecialRuntime.TryProcFrostNova entry0x96e990, instruction0x96eab2; WeaponSkillSpecialRuntime.TryProcFrostNova entry0x96e990, instruction0x96eb39
Saved uses: None in the existing snapshot.

## 20000459: Neurotoxin
Current name:  神经毒素 . Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-042 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:46 → Desc:  攻击有{0}%概率使目标“失明”，使其接下来的{1}次攻击全部丢失（未命中）。 
- loc:其他技能_46_Desc → cn: 攻击有{0}%概率使目标“失明”，使其接下来的{1}次攻击全部丢失（未命中）。

Archived English associated with 其他技能_46_Desc: Attacks have a {0}% chance to Blind the target, causing its next {1} attacks to miss.
Archived English associated with 其他技能_46_Desc: Attacks have a {0}% chance to Blind the target, causing its next {1} attacks to miss.

### GD-043 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:EquipAttributeConfig:61 → Desc:  攻击有{0}%概率使目标“失明”，使其接下来的{1}次攻击全部丢失（未命中）。 
- loc:装备词条_61_Desc → cn: 攻击有{0}%概率使目标“失明”，使其接下来的{1}次攻击全部丢失（未命中）。

Archived English associated with 装备词条_61_Desc: Attacks have a {0}% chance to Blind the target, causing its next {1} attacks to miss.
Archived English associated with 装备词条_61_Desc: Attacks have a {0}% chance to Blind the target, causing its next {1} attacks to miss.

### GD-087 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:46 → Desc:  攻击有{0}%概率使目标“失明”，使其接下来的{1}次攻击全部丢失（未命中）。 
- wiki:skillLevels:20000459:46 → Desc: 攻击有{0}%概率使目标“失明”，使其接下来的{1}次攻击全部丢失（未命中）。

Archived English associated with 其他技能_46_Desc: Attacks have a {0}% chance to Blind the target, causing its next {1} attacks to miss.
Archived English associated with 其他技能_46_Desc: Attacks have a {0}% chance to Blind the target, causing its next {1} attacks to miss.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:46",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "100",
      "EffectType2": "固定",
      "EffectParam2": "3",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000481: Chain Thunder
Current name: 闪电链. Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-049 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:64 → Desc: 普攻有{0}%概率触发闪电链
- loc:其他技能_64_Desc → cn: 普攻有{0}%概率触发【闪电链】

Archived English associated with 其他技能_64_Desc: Basic attacks have a {0}% chance to trigger [Chain Thunder].
Archived English associated with 其他技能_64_Desc: Basic attacks have a {0}% chance to trigger [Chain Thunder].

### GD-050 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:EquipAttributeConfig:6 → Desc: 普攻有{0}%概率触发闪电链
- loc:装备词条_6_Desc → cn: 普攻有{0}%概率触发【闪电链】

Archived English associated with 装备词条_6_Desc: Basic attacks have a {0}% chance to trigger [Chain Thunder].
Archived English associated with 装备词条_6_Desc: Basic attacks have a {0}% chance to trigger [Chain Thunder].

### GD-089 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:64 → Desc: 普攻有{0}%概率触发闪电链
- wiki:skillLevels:20000481:64 → Desc: 普攻有{0}%概率触发【闪电链】

Archived English associated with 其他技能_64_Desc: Basic attacks have a {0}% chance to trigger [Chain Thunder].
Archived English associated with 其他技能_64_Desc: Basic attacks have a {0}% chance to trigger [Chain Thunder].

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:64",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "100",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: WeaponSkillLightningChain20000481.TryProcOnNormalAttackFired entry0x98efd0, instruction0x98f15e; WeaponSkillLightningChain20000481.TryProcOnNormalAttackFired entry0x98efd0, instruction0x98f1c1; WeaponSkillLightningChain20000481.TryProcOnNormalAttackFired entry0x98efd0, instruction0x98f745
Saved uses: None in the existing snapshot.

## 20000482: Chain Thunder Boost
Current name: 闪电链强化. Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-051 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:65 → Desc: 全体闪电链链接对象+{0}
- loc:其他技能_65_Desc → cn: 全体【闪电链】链接对象+{0}

Archived English associated with 其他技能_65_Desc: All allies' [Chain Thunder] targets +{0}
Archived English associated with 其他技能_65_Desc: All allies' [Chain Thunder] targets +{0}

### GD-052 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:EquipAttributeConfig:17 → Desc: 全体闪电链链接对象+{0}
- loc:装备词条_17_Desc → cn: 全体【闪电链】链接对象+{0}

Archived English associated with 装备词条_17_Desc: All allies' [Chain Thunder] targets +{0}
Archived English associated with 装备词条_17_Desc: All allies' [Chain Thunder] targets +{0}

### GD-090 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; cosmetic-under-limited-normalizer; mechanicResolution=Unverified.
- config:OtherSkillConfig:65 → Desc: 全体闪电链链接对象+{0}
- wiki:skillLevels:20000482:65 → Desc: 全体【闪电链】链接对象+{0}

Archived English associated with 其他技能_65_Desc: All allies' [Chain Thunder] targets +{0}
Archived English associated with 其他技能_65_Desc: All allies' [Chain Thunder] targets +{0}

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:65",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "固定",
      "EffectParam": "1",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000494: Spark Splash
Current name: 火花溅射. Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 2/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-059 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:208 → Desc: 持有者的伤害无视目标{0}%的火属性抗性。
- loc:其他技能_208_Desc → cn: 持有者的伤害忽视目标{0}%的火属性抗性。

Archived English associated with 其他技能_208_Desc: The holder's damage ignores {0}% of the target's Fire Resistance.
Archived English associated with 其他技能_208_Desc: The holder's damage ignores {0}% of the target's Fire Resistance.

### GD-060 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:1259 → Desc: 持有者的伤害无视目标{0}%的火属性抗性。
- loc:装备词条_1259_Desc → cn: 持有者的伤害忽视目标{0}%的火属性抗性。

Archived English associated with 装备词条_1259_Desc: The holder's damage ignores {0}% of the target's Fire Resistance.
Archived English associated with 装备词条_1259_Desc: The holder's damage ignores {0}% of the target's Fire Resistance.

### GD-076 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:208 → Desc: 持有者的伤害无视目标{0}%的火属性抗性。
- wiki:skillLevels:20000494:208 → Desc: 持有者的伤害忽视目标{0}%的火属性抗性。

Archived English associated with 其他技能_208_Desc: The holder's damage ignores {0}% of the target's Fire Resistance.
Archived English associated with 其他技能_208_Desc: The holder's damage ignores {0}% of the target's Fire Resistance.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:208",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "200",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: P1 Dragon Gun[6002] equip2Uid UIDd82642d960bd484f9378e89e3a46e81b; P5 Ember Mage[1001] equip2Uid UIDf62122baa0a54a1897af41955ea7292e

## 20000495: Snow Support
Current name: 冰雪支援. Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 1/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-061 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:209 → Desc: 持有者的伤害无视目标{0}%的冰属性抗性。
- loc:其他技能_209_Desc → cn: 持有者的伤害忽视目标{0}%的冰属性抗性。

Archived English associated with 其他技能_209_Desc: The holder's damage ignores {0}% of the target's Ice Resistance.
Archived English associated with 其他技能_209_Desc: The holder's damage ignores {0}% of the target's Ice Resistance.

### GD-062 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:1260 → Desc: 持有者的伤害无视目标{0}%的冰属性抗性。
- loc:装备词条_1260_Desc → cn: 持有者的伤害忽视目标{0}%的冰属性抗性。

Archived English associated with 装备词条_1260_Desc: The holder's damage ignores {0}% of the target's Ice Resistance.
Archived English associated with 装备词条_1260_Desc: The holder's damage ignores {0}% of the target's Ice Resistance.

### GD-077 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:209 → Desc: 持有者的伤害无视目标{0}%的冰属性抗性。
- wiki:skillLevels:20000495:209 → Desc: 持有者的伤害忽视目标{0}%的冰属性抗性。

Archived English associated with 其他技能_209_Desc: The holder's damage ignores {0}% of the target's Ice Resistance.
Archived English associated with 其他技能_209_Desc: The holder's damage ignores {0}% of the target's Ice Resistance.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:209",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "200",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: P6 Frost Beast[3002] equip2Uid UID3c6ffc006dae45a5bf59a2fab20f8a0b

## 20000496: Toxin Spread
Current name: 毒素蔓延. Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-063 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:210 → Desc: 持有者的伤害无视目标{0}%的毒属性抗性。
- loc:其他技能_210_Desc → cn: 持有者的伤害忽视目标{0}%的毒属性抗性。

Archived English associated with 其他技能_210_Desc: The holder's damage ignores {0}% of the target's Poison Resistance.
Archived English associated with 其他技能_210_Desc: The holder's damage ignores {0}% of the target's Poison Resistance.

### GD-064 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:1261 → Desc: 持有者的伤害无视目标{0}%的毒属性抗性。
- loc:装备词条_1261_Desc → cn: 持有者的伤害忽视目标{0}%的毒属性抗性。

Archived English associated with 装备词条_1261_Desc: The holder's damage ignores {0}% of the target's Poison Resistance.
Archived English associated with 装备词条_1261_Desc: The holder's damage ignores {0}% of the target's Poison Resistance.

### GD-078 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:210 → Desc: 持有者的伤害无视目标{0}%的毒属性抗性。
- wiki:skillLevels:20000496:210 → Desc: 持有者的伤害忽视目标{0}%的毒属性抗性。

Archived English associated with 其他技能_210_Desc: The holder's damage ignores {0}% of the target's Poison Resistance.
Archived English associated with 其他技能_210_Desc: The holder's damage ignores {0}% of the target's Poison Resistance.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:210",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "200",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

## 20000497: Physical Glimmer
Current name: 物理之光. Review P3/Inferred: Text differs; semantic incompatibility has not been established.
Native mechanic status: Unverified; optimizerEligible=false. Saved preset uses: 0/10.
Next discriminator: Review the exact strings and formatter/caller before interpreting any mechanic.

### GD-065 — current-skill-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:211 → Desc: 持有者的伤害无视目标{0}%的物理抗性。
- loc:其他技能_211_Desc → cn: 持有者的伤害忽视目标{0}%的物理抗性。

Archived English associated with 其他技能_211_Desc: The holder's damage ignores {0}% of the target's Physical Resistance.
Archived English associated with 其他技能_211_Desc: The holder's damage ignores {0}% of the target's Physical Resistance.

### GD-066 — current-affix-vs-archived-localized-Chinese
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:EquipAttributeConfig:1262 → Desc: 持有者的伤害无视目标{0}%的物理抗性。
- loc:装备词条_1262_Desc → cn: 持有者的伤害忽视目标{0}%的物理抗性。

Archived English associated with 装备词条_1262_Desc: The holder's damage ignores {0}% of the target's Physical Resistance.
Archived English associated with 装备词条_1262_Desc: The holder's damage ignores {0}% of the target's Physical Resistance.

### GD-079 — current-skill-vs-archived-wiki-export
Classification: Confirmed as a saved-text difference; wording-or-meaning-review; mechanicResolution=Unverified.
- config:OtherSkillConfig:211 → Desc: 持有者的伤害无视目标{0}%的物理抗性。
- wiki:skillLevels:20000497:211 → Desc: 持有者的伤害忽视目标{0}%的物理抗性。

Archived English associated with 其他技能_211_Desc: The holder's damage ignores {0}% of the target's Physical Resistance.
Archived English associated with 其他技能_211_Desc: The holder's damage ignores {0}% of the target's Physical Resistance.

Raw current parameter fields:
```json
[
  {
    "recordId": "config:OtherSkillConfig:211",
    "fields": {
      "CD": 0,
      "InitCD": 0,
      "TriggerCondition": "",
      "ConditionParam": "",
      "EffectType": "千分比",
      "EffectParam": "200",
      "EffectType2": "",
      "EffectParam2": "",
      "EffectType3": "",
      "EffectParam3": ""
    }
  }
]
```
Native literal candidates: None in the audited bounded archive; no address guessed.
Saved uses: None in the existing snapshot.

