# HR01 summon component and caller verification

Confirmed for observed build/profiles: 48 component samples across summons7008/7011/7013; 24 samples include successful typed source-hero controls. None of these summon objects, their inactive-inclusive children or parents contained HeroStatSystem or HeroEquipStatResolver. Source heroes did contain both. The earlier421 paired lifecycle captures are preserved in summon-capture.json.

| Summon | Source hero | Skill group | Observed route |
|---|---|---|---|
|7008|1031|103101|SpawnConfiguredSummons0x898eb0 → SpawnCombatSummonAt0x5c73a0 → SetupSummonUnit0x5d6bb0 → Init0x5d2e70|
|7011|1014|101402|TrySpawn0x87c7c0 → same shared route|
|7013|1012|101201|SetupSummonFromSummonRow0x8b8fa0 → SetupSummonUnit → Init|

7008/7011 also reach CombatSummonController.Init0x5bfb90; sampled7013 Ice Pillars lack that component. All observed spawn/setup callback pool comparisons were unchanged, with no nested Castle contributor callbacks.

**Inferred simulator implication:** do not duplicate the source hero's Castle equipment contribution for each instance of these compatible summon profiles. This remains an explicitly inferred profile, not a globally enabled formula. Structured profiles are in summon-profiles.json; findings.json follows the existing finding schema and includes build hashes, trigger conditions, exact source paths, conflicts and resolving tests.

**Limits and conflicts:** SummonUnit also appears on anonymous CaptainController bodies with an empty summon ID; that does not contradict verified Archangel gear contribution through its hero representation. Other summon families, owner-level/deferred registrations and component changes outside sampled stages remain unverified. TrySpawnCombatSummon0x5c9010 was not exercised. A probe startup overload mismatch was corrected using available Unity metadata; both successful runs had no script/query errors. The ongoing lifecycle observer patched the first5bytes of Init0x5d2e70; that instruction is excluded from native mechanic inference. All6 cited caller instructions match the hashed game DLL; other unexpected instruction mismatches:0.

**Next controlled test:** a new summon family, preferably an identified gear/talent or ownerless elemental summon. Identify its producing item/skill first; keep other deployed gear fixed and capture its spawn/despawn plus component/caller state. Another unchanged run with7008/7011/7013 is unnecessary. Damaged-Castle maxHP validation remains blocked by roster lock and healing; additional rarity1-parent-enhanced/rarity2 enemy coverage remains outside this component follow-up.

Shared databases, other sessions' outputs, saves and live DPS captures were not changed. Only this HR01 session directory is updated. Workspace has no Git repository; no commit was made.

Validation:5/5 targeted tests passed. All6 call-site addresses are contained within the named runtime methods and match on-disk opcodes.

## Next controlled source: Flame Gem

Fresh read-only inventory check (2026-11-10T01:52:05.818Z): 4002 equipment items inspected, plus 543 learned talent-node IDs across saved presets. Owned gear has summon-modifier groups20000513/20000514/20000485/20000486; no directly linked elemental-spawn source was found through the scanned gear/talent config joins. This is not a universal native exclusion. Flame Gem treasure31 is unlocked and unequipped. Current treasure order is10,50,55,39,2.

Use Flame Gem31 in place of Gilded Coin Pouch2 (fifth slot), leaving unit gear/talents unchanged. Native handler0x97d1f0 checks treasure31 and queues30000031 at0x97d4bb; config row100 points to7003. Reset0x97d4f0 clears its two guards, so the protocol starts a fresh battle. Request count is1+max(0,global summon count bonus); successful spawn remains unverified until captured. 757 unique instruction byte records matched the DLL. Exact protocol and readiness: flame-test-plan.json; session-only observer: flame-observer-status.json.

## Next controlled source: Flame Gem

Fresh read-only inventory check (2026-11-10T01:52:05.818Z): 4002 equipment items inspected, plus 543 learned talent-node IDs across saved presets. Owned gear has summon-modifier groups20000513/20000514/20000485/20000486; no directly linked elemental-spawn source was found through the scanned gear/talent config joins. This is not a universal native exclusion. Flame Gem treasure31 is unlocked and unequipped. Current treasure order is10,50,55,39,2.

Use Flame Gem31 in place of Gilded Coin Pouch2 (fifth slot), leaving unit gear/talents unchanged. Native handler0x97d1f0 checks treasure31 and queues30000031 at0x97d4bb; config row100 points to7003. Reset0x97d4f0 clears its two guards, so the protocol starts a fresh battle. Request count is1+max(0,global summon count bonus); successful spawn remains unverified until captured. 757 unique instruction byte records matched the DLL. Exact protocol and readiness: flame-test-plan.json; session-only observer: flame-observer-status.json.

## Flame Gem trial: source conflict

2026-11-10T02:01:23.638Z: user completed the trial and reports Flame Gem only increases fire damage. Capture records6 battle-start handler calls,0 opening summon requests and0 summon7003 events; only7008/7011/7013 numbered summon calls appear. No7003 Castle eligibility finding is confirmed. The previous recommendation overstated the source's live suitability.

Loaded runtime treasure31 still links to30000031. Native guard names are now resolved: TreasureManager.IsInited, TryGetEquippedSlot31, FireGem._spawnedThisBattle/_spawnInProgress and WaveSpawner.InWave. The first observer did not capture equipment arguments or gate results, so the failure cause remains unverified. User visuals/tooltip are retained as conflicts. Next test is item identity and equipment-check tracing outside combat, not another60second run. See flame-trial-result.json.

## Successful Flame Gem follow-up

2026-11-10T02:10:25.837Z: treasure31 equip (seq2417) and successful gate checks precede group30000031 request (seq2426), requesting two7003 Fire Elementals. Both objects have complete post-init/post-controller-init/pre-disable samples. The first spawn nests within FireGem; the second follows through the opening queue. SourceHero is null. Caller edges include0x97d4bb→0x5c5cb0,0x5c927d→0x5c73a0,0x5c7804→0x5d6bb0 and0x5d6f71→0x5d2e70.

**Confirmed:** sampled component absence and zero pool deltas across selected creation callbacks. **Inferred:** this profile adds no direct Castle equipment contribution; calculatorSafe remains false. A separate contributor removes/restores30 HP points between spawns, so whole-window constant-total claims would be false. Pre-disable is not post-disable evidence. Later generation0 samples are excluded. The earlier failed trial and tooltip discrepancy remain preserved.

The last captured equip and read-only save still show31 in slot5, despite the reported restoration. Next controlled step is ID2 baseline restoration, then a15second fresh battle to check the equipment gate. No repeated60second summon trial is needed. See flame-success-result.json; shared calculator files remain untouched for parallel-session isolation.
