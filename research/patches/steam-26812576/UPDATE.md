# Knowledge refresh — Steam build 26812576

Verified from installed files on 26 November 2026. This refresh includes the still-unmerged build-26682698 refresh from PR #36, preserves both historical databases, and adds a new searchable configuration/evidence database. No game process was accessed and no live test was run.

## What changed in configuration

Comparison against the preserved 26682698 extraction: **55 tables, 16,294 source rows; 114 added rows, 5 changed rows, 12 changed fields, no removed rows and no unresolved duplicate groups**. One blank character sentinel is excluded from normalized `config_rows`, which contains 16,293 rows. Matching uses stable IDs and retains duplicate multiplicity, not array positions.

- 100 Tower rows added, giving 900 rows. ID 900 has TowerID 6, Time 30, CastleId 10045, monster groups 91–96 and configured GoldGain 100000000000. These are configured values, not a measured per-victory payout after modifiers.
- Three buffs added: 20000402, 91000037 and 91000038. Buff 91000037 references 91000017, 91000027 and 91000024; its presence does not independently prove every component's runtime behavior.
- Six MonsterGroup rows, four KeepOnline rows and one keyword row added.
- Five OtherSkill rows changed. Exact field values and IDs are in [CONFIG_DIFF.json](CONFIG_DIFF.json).

| Effect | Group / row ID | Configured changes |
|---|---|---|
| Heroic Blessing | 20000402 / 2 | EffectParam 10 → 1000 per-mille; EffectParam2 3000 → 1000 ms; description changed |
| Frost Shatter | 20000426 / 19 | EffectParam 500 → 2000 per-mille |
| Fortress Strike | 20000452 / 41 | EffectParam2 15 → 150 per-mille |
| Toxic Mire | 20000505 / 219 | New EffectParam3 350 per-mille; description changed |
| Hex | 20000508 / 222 | EffectParam 5000 → 2000 ms; new fixed EffectParam2 10; description changed |

Those parameter changes are **configuration evidence**. Parameter meaning, eligibility, stacking and delivered effects need their corresponding execution paths; this refresh does not label them live-verified. Tooltip changes are separately identified and their full text stays local.

Unit base rows, equipment items/affixes, hero skill rows, MonsterConfig base rows, OtherverseDungeonConfig (Rifts) and the other unchanged tables match the November 16 extraction. Unchanged configuration does not transfer old native addresses or establish unchanged runtime code. The earlier 26540892 → 26682698 changes remain in [the prior patch report](../steam-26682698/UPDATE.md).

## Newly consolidated mechanics

[CURRENT_FINDINGS.json](CURRENT_FINDINGS.json) contains ten bounded findings with separate conditions, limitations and evidence pointers. [EVIDENCE.json](EVIDENCE.json) records hashes and logical source identifiers without publishing private traces or game binaries.

**DT enemy scaling.** The preserved current-build native analysis was regenerated from disk: all 3,350 output lines match the original SHA-256. DT900's unmodified timer is 30 scaled game seconds. Enrage starts after the effective timer, immediately applies a step, and schedules further steps every five scaled seconds. Shipped attack and speed steps are 0.1: each factor is `1 + N * 0.1`, not repeated multiplication by 1.1. No upper cap appears in that step calculation. Monster Horn can shorten the effective timer. New runs reset enrage, including through an inlined reset. There is no fixed-time forced one-shot established by this evidence.

**Time and survival.** Both the wave and enrage clocks are scaled game time. Pauses, game speed and coroutine polling mean a saved real-time duration cannot identify an exact enrage level. Attack-speed changes, remaining Castle HP and healing timing also matter. Separate complete clears from defeats when comparing durations; unfinished or already-running attempts are not failures or complete-duration samples.

**Resources.** The historical approved 26812576 test validated selected accepted Diamond and Castle EXP paths, exact integer deltas, replay and cleanup. It did not establish full resource coverage or exact Gold income in that diagnostic. Gold income, spending, passive sources, Cow provisional rewards/settlement and reward ownership remain distinct questions.

**Buff uptime.** Sampled area/effect presence is not per-recipient buff uptime or proof that enemies died inside the zone. Cast counts are not uptime. Mirror becoming Solar still requires independently resolved source identity; missing identity is unknown, not zero.

**Incoming damage.** The current adapter retains elite/boss, ranged and flying evidence separately and preserves unknowns. Its General + Elite/Boss versus General + Ranged/Melee labels are documented as implementation evidence, not a new measurement of the applied mitigation amount. Projectile appearance and flying status alone do not prove ranged classification. A nearby hit or large hit is not proof of the lethal attack.

## Historical observations, not current-build promises

[HISTORICAL_OBSERVATIONS.json](HISTORICAL_OBSERVATIONS.json) records the older Gold notification-order issue and Hard Prime Demon tests. Cached Gold notifications can be stale in the examined older code; a notification is not a transaction. The tested Hard victories charged 250 Diamonds in victory settlement. Six natural defeats showed no monitored charge/refund, supporting no charge rather than a synthetic refund. These results are limited to their original build, paths and tested cases; they do not establish current costs for every difficulty or complete expense coverage.

Personal loadouts, experimental saves, private farm comparisons, kill counts and balances remain local. No general claim that a particular placement, Crit HP count, orange effect or longer survival universally improves income is made. Actual Gold/EXP per wall-clock minute must be measured under comparable conditions; all-source Farm income can include passive mining/residence and Tower income.

## How to use the refresh

Start with [CURRENT_BUILD.json](../../CURRENT_BUILD.json), then query the hash-pinned database. Current findings have `current.*` slugs; their confidence can still be incomplete. The older atlas remains pinned to build 26540892 and can be queried with `--baseline`. The November 16 database is also preserved. Do not interpret historical byte mismatches as confirmed gameplay changes.

Validation results are recorded in this directory's `VALIDATION.json` and the new version directory's `validation-tests.json`. The refresh includes independent installation hash checks, configuration diff reconciliation, source/provenance checks, read-only database integrity and privacy checks. No application or overlay code is changed.

The rebuilt index contains 154 mechanics (144 historical records and ten new bounded findings). Eleven baseline-only slugs remain accessible with `query.py --baseline`; the older database is preserved in full. The compiler also retains 61 unresolved historical source references and marks affected records incompatible rather than inventing missing evidence. See the version directory's `ARCHIVE_COVERAGE.json`. All 646 archived native-method entries have incompatible or unchecked old offsets for the new image; those comparisons are explicitly historical, not 646 independently remapped methods or confirmed gameplay changes.
