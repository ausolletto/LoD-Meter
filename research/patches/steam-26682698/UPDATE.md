# Installed update: Steam 26540892 to 26682698

Verified 16 November 2026 against local installed files. Baseline commit: 11ba93f997a155f737d4ccc35480b280e11074b2. Existing application/capture hooks, old builds and private data are preserved. No live attachment or game execution occurred.

## Evidence and compatibility

The old assembly/metadata pair is 0eacaceb3536… / 730594cd90ee…; the new pair is 98084d57903e… / 7aa186daa067…. CURRENT_BUILD.json identifies the full hashes and new searchable database. All 54 old raw table asset hashes were checked against the immutable published baseline before comparison. New extraction: 55 tables, 16,180 rows.

[CONFIG_DIFF.json](CONFIG_DIFF.json) contains stable-ID additions/removals and exact permitted old/new values. Complete tooltip prose and raw assets remain local. [NATIVE_REVALIDATION.json](NATIVE_REVALIDATION.json) contains bounded current native findings; [MARKSWOMAN_REVALIDATION.json](MARKSWOMAN_REVALIDATION.json) separately records the passive-registration check. These ledgers supplement the rebuilt config database; they do not promote every archived database claim to current-compatible.

Results: 14,933 rows unchanged, 1,211 added, 36 changed (61 fields), zero removed and zero unresolved duplicate groups. Repeated IDs retain multiplicity; no positional pairing was used.

## Changes by system

- Units: all CharactorConfig rows unchanged. Moon Blade active group 103301 gains configured direct-damage scaling per Rend stack: raw per-mille 100/150/200 at levels 1/2/3, capped at 10 stacks. Passive 103302 gains configured 1/2/3 Rend per qualifying normal-hit target. Those are configuration and tooltip changes; live execution, per-hit eligibility and actual damage are unmeasured. Bog Demon changes only skill-icon references in the compared skill rows.
- Orange effects: six newly configured groups are indexed by stable GroupId and exact pool membership in the new database. Existing orange rows are unchanged. New effects are configuration-only until their native paths are checked.
- Equipment: 13 equipment rows and six affix rows added. Existing affix changes: 1066 refine band6 50–70 to 50–71; 1080 Attack Gold refine bands corrected from 3–15 across bands to 30–80; 1084 Crit HP refine band1 14–28 to 1–28; 1124 summon damage base range150–200 to 300–400 per-mille. These changes do not alter the compared current farm's equipped affix IDs.
- Enemies: MonsterConfig base rows unchanged. MonsterHP Formula adds min(14,floor(wave/80000)) to the exponent of the base-HP term. This does not cap the entire formula. The new native getter reaches the table evaluator; the cap requires successful parsing, while fallback is separate. Configured GoldDrop and ExpDrop formulas are unchanged.
- Captain HP: below the 10000-level breakpoint coefficient 500 becomes 15000000; above it 15000 becomes 150000000 (constant 100 unchanged). Current native table path and fallback were inspected. This is captain-entity HP through CaptainHeroStatBridge, not shared Castle HP.
- Rewards/content: 976 drop-group rows added, 54 Rift rows added and all 15 old Rift rows gain InfiniteGemDropRate=0; Rift row14 BossBuff changes 91000017 to 91000002. Another 100 Tower rows are added. These facts do not prove accepted reward amounts or an 80-Diamond cost. LotteryConfig is new with 21 rows; KeepOnlineConfig adds 7 rows. Existing AutoGainConfig rows are unchanged.
- Treasures: Monster Horn62 unlock floor 600 to 500; Blade Crystal Core76 floor 500 to 525. Item99 description now concerns main-stat reforging; its rarity and item 10 rarity become 4. Description changes are not proof of a runtime transaction path.

## Bounded checks relevant to Gold farming

Zeus, Zap Dancer, Markswoman, Siren and the examined gold/DR/sustain affixes have no configured-value or focused English-tooltip change. Configuration stability alone does not transfer old capture signatures.

- Spellwarden20000512: current helper returns max(0,rounded configured total shots minus1). Configured 2 means ONE extra in this helper, not two extras or two accepted Gold awards. Cooldown parsing and direct call sites are rechecked; full Zeus volley delivery remains unmeasured.
- Limit Break20000504: current helpers retain active-cast blocking and infinity rather than 10 for the ordinary attack-speed cap. Markswoman passive group102902 has a separate registration routine, with no Limit Break check inside that bounded method. Level3 remains 750 per-mille=75 AS points; caller lifetime and live coverage remain unverified.
- Siren: configured turret buff and freeze conditions remain unchanged. Complete current recipient/trigger rules are not revalidated. Absolute Zero's interval helper and freeze-helper call were checked; target selection, immunity and actual uptime remain open.
- General DR: the inspected current helper retains p/(100+p);70% needs233.3333333333333 points. Registered contribution coverage remains a separate requirement. HP/MP restoration shares same-volley state, so extra projectiles are not automatically extra sustain events.
- Attack Gold, Kill Gold and reward recipient remain distinct from fired attacks, damage sources and killer ownership. Current accepted-award coverage, deferred Gold/Cow handling and source attribution need separately approved live validation.

## Historical evidence and validation

All 35 sampled native RVAs moved; 34 sampled byte ranges differ and one RestoreMP wrapper matches. Relocations/layout explain some changes; these are NOT 34 confirmed gameplay changes. The private native review independently checked 10,835 decoded instructions against preserved images with zero mismatches.

The refreshed compiler keeps historical methods attached to their source build, records old-offset mismatches and unresolved historical references, and gates current claims. It no longer hardcodes that an updated binary matches old evidence. The original atlas remains explicitly pinned to 26540892 via BASELINE_BUILD.json; validate it using --baseline-manifest rather than relabeling old claims. Current refresh checks and private validation results are documented in the dated local report. No old hooks are enabled by this update.

Private save/preset details are deliberately absent from this repository. The current Preset 3 comparison is in the local dated report; do not assume any preset name establishes what is equipped.

## Validation results

- Current sanitized database: 27/27 checks; private normalized database: 23/23 checks.
- Refresh safety tests: 9/9. Baseline-query checks: 6/6.
- Current refresh validator: 13 checks, 1,211 additions and 49 published old/new fields cross-checked; the remaining 12 text/icon fields stay local.
- Node 22.21.0 application tests: 90/90; diagnostics: 31/31.
- Archived atlas and enemy/wave validators pass with the explicit baseline manifest. Current installed-file hashes pass separately.
- Full private-save UID/native-asset/path publication scan passes, including the new SQLite binary.

The current rebuilt index has 144 historical mechanic records; eleven reward/accounting slugs are available only through the preserved 155-record baseline. See the version directory ARCHIVE_COVERAGE.json and query.py --baseline. This gap is explicit; missing private traces were not fabricated or silently discarded.
