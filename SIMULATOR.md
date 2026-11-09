# Direct-damage simulator

This is a partial expected-damage model, not a validated complete game simulation.
It never uses measured damage to manufacture a prediction or assign an owner.

1. Snapshot the game save consistently (the included `data/save.sqlite` was made
   using read-only SQLite `VACUUM INTO`; the original was not edited).
2. Run `node prepare-model.mjs data/save.sqlite "E:/SteamLibrary/steamapps/common/Legend of Defenders/Legend of Defenders_Data/StreamingAssets/CastleWiki/Content/index.html"`.
3. Supply independently verified effective stats in `data/scenario.json`. Example
   format below uses **illustrative values, not the player's real stats**:

```json
{
  "duration": 60,
  "units": {
    "1014": {
      "attackPower": 100,
      "attacksPerSecond": 2,
      "critRate": 0.5,
      "critMultiplier": 2,
      "normalSkillLevel": 1,
      "damageMultipliers": {"冰": 0.8}
    }
  }
}
```

4. Run `node predict.mjs data/save.sqlite data/game-data.json data/scenario.json capture-2026-11-09T22-33-36-152Z.ndjson`.

`attackPower` must already include the applicable equipped/stat modifiers;
`damageMultipliers` is an explicit combined outgoing/target mitigation factor.
Crit rate is a fraction and crit multiplier includes base damage. Each attack is
weighted by `1 + critRate * (critMultiplier - 1)`. Simple game rows with
`EffectType=伤害` use `EffectParam/100`. First normal attack is scheduled after
one attack interval; the horizon includes its endpoint. Each attack hits one
target unless `targets` is explicitly supplied. Specialized rows are rejected.

Optional `skills` entries select `{groupId, level, source, intervalSeconds,
firstAt, targets}`. Supplied schedules describe the scenario; they do not prove
that the game can sustain the mana or cooldowns. Source names must match recorded
source labels for source comparisons. Encounter IDs are never inferred.

Prediction output includes provenance, unsupported rows, and limitations. Comparison
groups by unit, source/skill label, element and encounter. These are partial-model
comparisons: aggregate errors can include unmodeled measured skills. Only matched
cells are suitable for a controlled direct-attack validation. Historical captures
do not contain effective stats, skill IDs, or encounter boundaries, so complete
equipped-team accuracy cannot be established retroactively. `null` means unavailable.
