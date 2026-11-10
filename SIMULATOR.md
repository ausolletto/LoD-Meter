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

## Independent mechanics evidence

See [MECHANICS_VERIFICATION.md](MECHANICS_VERIFICATION.md) and
`mechanics-database.json` for the current build-bound verification ledger.
`mechanics.mjs` exposes guarded, confirmed numeric helpers. Unverified formulas
remain null and are rejected by `calculateVerified`.

`node research/build-mechanics.mjs` generates `data/verified-game-data.json`
from extracted game tables for the existing prediction CLI. Unlike the wiki
export, its compared skill fields agree with the loaded game dictionaries.
This corrects input provenance; full equipped-team simulation remains pending
the activation and damage-order experiments documented in the report.

## Verified conditional scalar profile

Use `data/verified-game-data.json` as the data argument to `predict.mjs` for
packaged/runtime-checked skill fields. An individual `skills` entry can now
supply `scalarProfile` instead of `damageMultipliers`. Set `scenario.buildHashes`
to the independently checked installed build hashes. Unknown builds fail closed.

The profile requires explicit `element`, `attackFlat`, `attackPercentPoints`,
`damagePercentPoints`, `elementPercentPoints`, `coefficient` (ratio, not percent),
`normalRateMultiplier`, `criticalMultiplier`, `defense`, `resist01`,
`penetration01`, `independentPercentPoints`, `independentFlat`,
`conditionalPercentPoints` and `criticalOnlyPercentPoints`. The last two arrays
contain applicable separate multiplicative percentage terms; critical-only terms
are appended only on the critical branch. An empty array asserts that none apply.

The simulator supplies `critical=false/true` and weights those branches using the
unit's explicit `critRate`. `spec.scalarProfile.element` must match the skill's
element. Effective coefficients and conditionals must come from independently
verified runtime/configuration paths; they must not be fitted to meter totals.
The existing unit fields and explicit schedule are still required. For example:

```js
scenario.buildHashes = independentlyCheckedBuildHashes;
scenario.units['1024'].skills = [{
  groupId: '1024', level: 1, source: 'normal',
  intervalSeconds: independentlyVerifiedInterval,
  scalarProfile: {
    ...independentlyCapturedEffectiveScalarInputs,
    criticalOnlyPercentPoints: independentlyResolvedCriticalOnlyTerms
  }
}];
```

`basis.damageModel` distinguishes the verified conditional profile from the
legacy combined-multiplier assumption. Fire, Lightning and Poison currently have
supported profiles; Physical and Ice throw because their direct conditional
paths remain unresolved. The actual validation covers 1,315 held-out scalar
outputs, not full HP-loss totals or a complete equipped-team encounter.

Terminal resource recovery is now collected from Castle HP/MP mutation paths.
Positive requests at full resources record actual zero. Old captures cannot gain
missing restoration history. Resource source keys and item notes are retained;
recovery schedules are not yet simulated. See `MECHANICS_VERIFICATION.md` for
remaining damage-pipeline mismatches and resolving tests.
