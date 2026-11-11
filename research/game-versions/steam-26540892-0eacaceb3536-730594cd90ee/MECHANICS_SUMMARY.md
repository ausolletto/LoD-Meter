# Consolidated mechanics

Native, configuration and live-test claims retain their original conditions. Historical revisions are available through `mechanic_revisions`.

- Native-code verified: 88
- Configuration verified: 2
- Live-game verified: 3
- Supported but incomplete: 36
- Unknown or contradictory: 26

## GDC-01

Confidence: Supported but incomplete. Current-build-compatible: True.

Raw linked skill and affix descriptions disagree on Meteor triggering event.

Evidence ID: `795310307425257238`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## GDC-02

Confidence: Supported but incomplete. Current-build-compatible: True.

Archived affix localization for Summon Frenzy/Advanced Summoning appears swapped by effect category.

Evidence ID: `865276390602428671`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## GDC-03

Confidence: Supported but incomplete. Current-build-compatible: True.

Archived Purifying Light affix localization describes buff removal, while current linked text describes Rend conditions.

Evidence ID: `1108464310752553160`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## GDC-04

Confidence: Supported but incomplete. Current-build-compatible: True.

Spellwarden packaged/loaded EffectParam20000 differs from archived exports200000.

Evidence ID: `546426873132218750`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## GDC-05

Confidence: Unknown or contradictory. Current-build-compatible: True.

Assumption: all source descriptions can be used interchangeably for this gear set.

Evidence ID: `293281247226345359`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## GDC-06

Confidence: Unknown or contradictory. Current-build-compatible: True.

Any proposed skill/gear synergy, duplicate stacking, carrier eligibility or cooldown formula inferred only from these descriptions.

Evidence ID: `714297968506957890`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-01

Confidence: Supported but incomplete. Current-build-compatible: True.

All 12,103 pairs reproduce 9,958 matches and 2,145 failures. All 1,865 unpaired damage rows remain separate; all original payloads resolve to pinned source lines.

Evidence ID: `452527789135335949`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-02

Confidence: Native-code verified. Current-build-compatible: True.

Resolver non-debug order is optional flying-type scaling, ModifyIncomingDamage, conditional Death Gaze, positive-only minimum, then conditional frozen scaling. PreparedHit alone is insufficient.

Conditions: ["positive raw amount for flying scaling; monsterTypeCode 4/5/6; !IsDamageTransfer", "amplification not ignored on ProcessIncomingDamageHit resolver path"]

Limits: ["ApplyIncomingDamagePipeline is a separate method; do not add it again after ResolveIncomingDamageAmount.", "Flying training bonus and Falcon Eye are separate callsites, neither inferred from a residual.", "Actual flying percentage and type at each hit were not captured."]

Evidence ID: `363556718545170977`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-03

Confidence: Native-code verified. Current-build-compatible: True.

ProcessIncomingDamageHit has additional prefix and suffix stages absent from the legacy comparison: equipment multiplier, direct weapon HitEffects first float, late crit, lightning link, Falcon Eye, buff transformations and boss caps before float32 HP subtraction.

Conditions: ["current debug context, positive amount, direct/normal flags, IgnoreDamageAmplification and target state select branches"]

Limits: ["Do not assume these stages always multiply or always execute.", "Whole-hit entry HP and immediate pre-write HP differ when child hits intervene.", "Missing helper bodies and per-hit branch decisions preclude full terminal replay."]

Evidence ID: `655676025925680531`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-04

Confidence: Native-code verified. Current-build-compatible: True.

Death Gaze is conditional, compares the target instance ID to a stored mark, and multiplies positive damage by 1 + resolved positive percent points/100. Native 100 is a resolver fallback argument, not a proven capture value.

Conditions: ["valid target, positive amount, IsEquipped, runtime enable gate, current mark match, resolved bonus > 0"]

Limits: ["Extracted OtherSkillConfig row 78, GroupId 30000003 has EffectType 千分比 / EffectParam 500; preserve raw units.", "TreasureConfig Id 3 points to SkillId 30000003; the group ID is not the treasure row ID.", "No mark identity, equip membership, config-resolver return or branch result in this capture.", "RVA 0x94ee00 body/conversion is absent from the reviewed bounded extraction."]

Evidence ID: `782827757906648612`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-05

Confidence: Supported but incomplete. Current-build-compatible: True.

1,528 near-double failures occur in 44/276 enemy lifetimes. None of the 44 has an uncapped baseline match; 9,806 uncapped baseline matches remain elsewhere.

Evidence ID: `385185933404900666`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-06

Confidence: Supported but incomplete. Current-build-compatible: True.

The lifetime-stable near-double cohort prioritizes target-type flying scaling over a universal scalar. Death Gaze and other target state remain alternatives, not identified causes.

Conditions: ["requires measured monsterTypeCode, damage-transfer flag and actual GetFlyingDamagePercent result"]

Limits: ["The cohort was selected by observed residuals and must never be used as predictive eligibility.", "No live enemy identity or type is inferred from damage or HP magnitude.", "Cannot establish that any of the 44 targets met the flying branch."]

Evidence ID: `103296288885287873`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-07

Confidence: Unknown or contradictory. Current-build-compatible: True.

A universal 2x correction is incompatible with the retained 9,806 uncapped matches and native conditional branches.

Evidence ID: `562123835003778021`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-08

Confidence: Supported but incomplete. Current-build-compatible: True.

Normal/Fire: all 4 matches are baseline HP-limited; 428 uncapped failures have actual/baseline 1.1999812919547694–1.2000189193133244; one further failure is actual-HP-capped. Every one of the 433 prepared amounts equals its recorded parent projectile outgoing input.

Limits: ["This is a descriptive ratio, not an adopted 1.2 correction.", "All four apparent successes are censored and cannot validate the omitted stage."]

Evidence ID: `339391853436419414`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-09

Confidence: Supported but incomplete. Current-build-compatible: True.

For all 428 uncapped normal/Fire cases, parent entry HP minus first same-target child entry HP equals the emitted parent exclusive damage exactly. The residual exists before that child and is not explained by adding its damage to the parent.

Conditions: ["compare same enemy lifetime and recorded enclosing parent"]

Limits: ["No terminal requested amount or immediate HP-write snapshot was recorded; exact stage still unknown."]

Evidence ID: `970869754574589827`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-10

Confidence: Unknown or contradictory. Current-build-compatible: True.

Simply omitting the frozen helper from the baseline cannot explain all normal/Fire residuals: 25 failures already have frozenMultiplier 1.2000000476837158.

Limits: ["A second independent 20% branch remains possible; time-dependent state is not ruled out."]

Evidence ID: `178013699498679231`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-11

Confidence: Supported but incomplete. Current-build-compatible: True.

Fire Mark (OtherSkillConfig row 216, GroupId 20000502, raw per-mille parameter 200) is a discriminating candidate for the Fire bonus plus child-hit pattern. Native ProcessIncomingDamageHit multiplies a returned weapon HitEffects field before ResolveIncomingDamageAmount.

Conditions: ["actual direct-hit eligibility, native resolved Fire element and mark state must be observed"]

Limits: ["Config text alone does not prove PrepareHit implements this row or that it was equipped.", "Do not assign GroupId 20000502 or owner 6002 to events by magnitude.", "Bodies for PrepareWeaponDirectHit 0x8ffc60 / WeaponSkillFireIceRuntime.PrepareHit 0x98e2c0 are not in reviewed bounded disassembly.", "HitEffects first-field value and selected config ID were not recorded."]

Evidence ID: `965784502616313315`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-12

Confidence: Native-code verified. Current-build-compatible: True.

PreparedHit unboxed offsets target 0, source 8, damage 0x10, label 0x18, element 0x20, critical 0x58, normal 0x5c and equipmentApplied 0x5d agree with metadata minus the boxed header and native accesses. The normal projectile path deliberately passes null source/label/element and false normal/equipment fields into its constructor.

Limits: ["False prepared.normal is not proof that the enclosing debug normal context is false.", "Only recorded fields are validated; full formula bytes and scope constructor behavior remain uncaptured."]

Evidence ID: `1116205313281399138`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-13

Confidence: Supported but incomplete. Current-build-compatible: True.

The normal/Fire null prepared element is consistent with intentional context inheritance, not an established bad PreparedHit offset. BeginNormalAttack precedes construction; ProcessIncomingDamageHit reads current context separately.

Limits: ["Combat scope constructor at 0xce8bd0 is not bounded in the reviewed extraction; its full merge/restoration behavior is unverified."]

Evidence ID: `527178425392314551`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-14

Confidence: Unknown or contradictory. Current-build-compatible: True.

Immediate native callers and actual source ownership cannot be reconstructed for all pairs. Static call at 0x541749 has return 0x54174e, but no event recorded that return address.

Limits: ["Nearest hooked scope and independent compute return RVAs are not Commit immediate callers."]

Evidence ID: `867119860656141152`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-15

Confidence: Supported but incomplete. Current-build-compatible: True.

All 1,865 unpaired events lack a PreparedHit; 21 also lack a prior hit-input under the legacy key and all 21 precede raw line 50. Another 1,844 have a legacy hit-input candidate, which does not by itself establish a unique terminal operation.

Limits: ["No pair does not imply loss events or missing HP capture.", "Startup installation window is inferred for the first 22 unpaired events, not proven for every event."]

Evidence ID: `207271679697259049`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-16

Confidence: Native-code verified. Current-build-compatible: True.

Native clamp leaves nonpositive values unchanged. Float32 baseline approximation does not rescue any of the 2,145 failures; the legacy unconditional max(1,x) is nevertheless not the native rule for x<=0.

Limits: ["Approximation aggregates vulnerability rounding; it is a diagnostic, not exact replay."]

Evidence ID: `220020927102745658`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-17

Confidence: Native-code verified. Current-build-compatible: True.

PassiveSkillDispatcher.ModifyIncomingDamage composes Tear, Paralysis, Missile Mark and WeaponSkillSpecialRuntime.ModifyIncomingDamage. The last method is identity in this build; Death Gaze is outside this helper.

Evidence ID: `461174304016448245`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-18

Confidence: Native-code verified. Current-build-compatible: True.

The debug resolver also applies Death Gaze, positive clamp and frozen in sequence. Its second Death Gaze call is diagnostic: the first result remains in xmm8 and feeds the clamp. It is not a second sequential damage amplification.

Evidence ID: `399049868325364805`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## HR02-19

Confidence: Unknown or contradictory. Current-build-compatible: True.

188 other failed pairs remain: normal Lightning 176, normal Ice 7, unknown Ice 1, unknown Fire 2, normal Physical 2. Config row 44 / GroupId 20000457 and native Lightning Link call identify a candidate, not event attribution.

Limits: ["Late crit, caps, context and additional target stages remain unresolved."]

Evidence ID: `415259930955965146`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-001

Confidence: Native-code verified. Current-build-compatible: True.

Rend and Paralysis compose sequentially in the inspected incoming-damage dispatcher. This is target-wide amplification for positive damage reaching this route.

Formula: `D_after = D_before * (1.3 + fullRendBonusRatio) * 1.3; below full Rend cap: 1.69 * D_before`

Conditions: ["Both buffs are active on the same valid enemy.", "Positive damage traverses PassiveSkillDispatcher.ModifyIncomingDamage."]

Limits: ["Not a universal final-HP multiplier; later mitigation/clamps/bypasses, immunity and status uptime remain separate."]

Evidence ID: `1025680253000108462`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-002

Confidence: Native-code verified. Current-build-compatible: True.

Command Aura counts equipped copies from enumerated friendly units whose source and target slots have content type 0 and vertical separation <=0.6; each copy contributes 75 attack percent points and 75 crit-rate points with the packaged parameter.

Formula: `attackPoints = critPoints = 75 * eligibleEquippedCopies`

Conditions: ["Source and recipient have valid slots, contentType=0.", "abs(sourceSlot.worldY-targetSlot.worldY)<=0.6.", "Source equipment resolves group 20000441."]

Limits: ["No whole-17-unit aura: tower/captain slots fail this filter.", "Enumeration lifecycle is a separate condition; saved ownership alone does not count.", "75 points is the current table value; the native fallback is 25 points."]

Evidence ID: `577744555653028216`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-003

Confidence: Native-code verified. Current-build-compatible: True.

Radiant Combat is deterministic cooldown subtraction using uncapped normal-attack crit rate, not a crit-chance roll.

Formula: `secondsRemoved = max(0,configuredSeconds) * uncappedNormalCritRate01; current configuredSeconds=1`

Conditions: ["Eligible normal-attack-fired callback reaches TryProcStreamlight.", "Holder has group 20000465 and a SkillCaster.", "Uncapped normal crit rate >0; target cooldown is reducible."]

Limits: ["EquipAttributeConfig rows 62 and 10016 describe a probability; current OtherSkillConfig and native code instead multiply crit ratio by seconds.", "No CountSkillOccurrences in this helper: duplicate copies are not multiplied here.", "Actual cast frequency still depends on mana, busy state and attack scheduling."]

Evidence ID: `575869199613663159`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-004

Confidence: Native-code verified. Current-build-compatible: True.

Radiant Combat has a native Captain attack-to-timer route for Captains 3001–3004. Captain attacks call the fired dispatcher; the cooldown helper routes their timers through CaptainHeroStatBridge.

Conditions: ["Valid Captain HeroUnit bridge and SkillCaster.", "Eligible pending normal attack reaches fired dispatcher; holder is not action-muted.", "Positive crit rate and remaining cooldown; gear skill enabled."]

Limits: ["Native-path confirmation, not a live per-Captain test.", "Archangel 3005 is a fixed-cooldown exception."]

Evidence ID: `371047382146979062`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-005

Confidence: Unknown or contradictory. Current-build-compatible: True.

Hypothesis: Radiant Combat reduces Archangel 3005 ultimate 300501. The cooldown mutator returns on the fixed-cooldown guard; that guard identifies GroupId 300501.

Conditions: ["finalUltimateSkill.GroupId=300501.", "Call goes through SkillCaster.ReduceCooldownRemainBySeconds or the Captain timer setter."]

Limits: ["Does not establish every conceivable external timer-writing path."]

Evidence ID: `70583433345113983`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-006

Confidence: Native-code verified. Current-build-compatible: True.

Time Bard active 100601 reads OtherEffectParam as positive milliseconds, converts to seconds, and reduces only eligible occupied hero slots (contentType=0). Captain slots (type 2) are excluded before the shared cooldown helper.

Formula: `At configured level 3: remove 6000/1000 = 6 seconds from each eligible hero timer; base CD=45000ms, InitCD=5000ms`

Conditions: ["The native handler receives skill GroupId 100601.", "Recipient slot contentType=0, occupied flag and valid unit/caster."]

Limits: ["Raw handler names are unresolved in the saved catalog; GroupId comparison 0x188f9 and call chain establish attribution.", "Wiki CD=30000 differs from packaged/previously loaded CD=45000.", "Passive 100602 has separate selected-row assignment rules, resolved in SYN-035/036."]

Evidence ID: `679923218562751018`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-007

Confidence: Native-code verified. Current-build-compatible: True.

The Hen Gen 101802 crit contribution is capped at 100 percentage points. Command Aura and this contribution are added separately in the uncapped normal-crit getter; Hen Gen does not disable Command Aura there.

Conditions: ["Hen Gen source is valid/active, ID 1018, with passive GroupId 101802 and native eligibility checks passing.", "Compare recipient uncapped normal-crit calculation."]

Limits: ["Accumulator/owner lifecycle is resolved in SYN-031/032; waivers in SYN-033.", "Do not infer extra ordinary crit probability above 100%; Radiant uses the uncapped getter.", "Command Aura retains its attack contribution and row occupancy cost."]

Evidence ID: `89244749202646078`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-008

Confidence: Supported but incomplete. Current-build-compatible: True.

Command Aura may be redundant for ordinary critical-hit probability once Hen Gen supplies enough crit, but remains a candidate for attack scaling and Radiant Combat timer reduction. The blanket claim that the pairing is ineffective is unsupported.

Formula: `At current Aura parameter, one eligible copy adds 0.75 seconds of requested Radiant reduction per eligible fired callback, before timer clipping.`

Conditions: ["Recipient meets Aura row constraints.", "Crit probability is already saturated in the actual hit route.", "For residual cooldown value, recipient equips Radiant Combat and has reducible skill cooldown."]

Limits: ["No claim of a universally best placement or guaranteed DPS gain.", "Radiant cannot improve Archangel 300501 through this mutator."]

Evidence ID: `315856698943891776`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-009

Confidence: Native-code verified. Current-build-compatible: True.

Paralyzing Strike requires the target already to have Shock 100006; it then rolls the configured probability and applies Paralysis 100013 with a hard-coded two-second requested duration.

Conditions: ["Valid carrier/target and equipped group 20000418.", "Resolved normal-attack callback; target receiver has Shock 100006.", "Random roll succeeds (current parameter 100 permille = 10%)."]

Limits: ["Successful ApplyBuff request does not prove control uptime on every immune/boss target.", "Helper uses fixed duration 2 seconds; do not generalize table edits to runtime."]

Evidence ID: `343327638090749507`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-010

Confidence: Native-code verified. Current-build-compatible: True.

Thunder Spirit Link stores one ratio per target instance and returns 1+that nonnegative ratio for Lightning damage. The setter overwrites the dictionary entry rather than adding equipment copies.

Formula: `Current configured ratio 0.35 => helper multiplier 1.35`

Conditions: ["An equipped carrier marks a valid target instance through TryApplyLightningLinkMark.", "Damage route requests the helper with normalized Lightning element."]

Limits: ["Native helper semantics do not prove every damage route calls it.", "Stored target lifecycle cleanup and immunity are not fully traced.", "Duplicate carriers can improve coverage; they do not add ratios in this setter."]

Evidence ID: `603783083778375301`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-011

Confidence: Supported but incomplete. Current-build-compatible: True.

Hen Gen conversion plus Thunder Spirit Link and Shock-to-Paralysis is a candidate for shared Lightning amplification on eligible converted attackers. Native conversion excludes Captain type-2 slots; full outgoing damage-route coverage remains unverified.

Conditions: ["Hen Gen active is unlocked and active.", "Attack actually resolves as Lightning, marked target remains valid.", "Paralysis requires Shock and successful application."]

Limits: ["Do not assume elemental conversion preserves native-element-only procs or reaches all 17 units.", "Thunder Mark counters and true-damage basis not verified here.", "Do not multiply every listed effect into a final damage estimate."]

Evidence ID: `633380827459197055`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-012

Confidence: Native-code verified. Current-build-compatible: True.

Global summon damage/HP equipment bonuses from Summon Boost 20000485 and Summon Frenzy 20000513 are accumulated additively across occurrences enumerated by the native helper.

Formula: `poolPoints = 30*eligibleCopies(20000485) + 30*eligibleCopies(20000513)`

Conditions: ["Carrier appears in the occupied friendly-slot iterator and equipment occurrences resolve.", "Summon follows the SetupSummonUnit initialization path."]

Limits: ["Carrier enumeration and setup snapshot are resolved in SYN-037/039.", "Two 30-point contributions add to 60 points; they are not separate 1.3 multipliers.", "Other summon paths and later refresh behavior need separate verification."]

Evidence ID: `369698501493418701`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-013

Confidence: Native-code verified. Current-build-compatible: True.

Advanced Summoning 20000514 contributes additive lifetime seconds: the helper multiplies its parsed second parameter by global occurrences; current configuration gives one extra second per counted copy.

Formula: `extraLifetimeSeconds = eligibleCopies(20000514) * 1`

Conditions: ["CountGlobalSummonSkillStacks returns positive occurrences.", "Summon lifetime setup consumes this helper."]

Limits: ["Not proof of permanent summons, simultaneous count caps, replacement behavior or every summon source."]

Evidence ID: `1003919701883569589`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-014

Confidence: Supported but incomplete. Current-build-compatible: True.

Summon count plus additive summon damage/HP plus Archangel flags is a high-impact formation candidate: it combines more bodies, stronger bodies, and a separate spatial damage multiplier.

Conditions: ["At least one valid summon producer.", "Global contributors enumerate correctly.", "Summons lie within active, unexpired Archangel flag horizontal range."]

Limits: ["Counts, lifetimes and damage multipliers do not establish effective simultaneous DPS.", "Extra summons can encounter caps, replacement, travel delays or target contention.", "Configured Archangel level-3 flag values are 6000ms cadence, 350 permille damage and 3000ms duration; observed flag scheduling is separate."]

Evidence ID: `649148542033568242`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-015

Confidence: Native-code verified. Current-build-compatible: True.

Archangel flag summon bonuses add across active eligible flags, then form one multiplier. The helper checks validity, expiration and horizontal distance.

Formula: `multiplier = 1 + max(0,sum(eligibleFlagDamagePercentPoints))/100`

Conditions: ["Active flag state, valid flag object and unexpired time.", "Summon position passes horizontal radius check."]

Limits: ["Not a global aura or evidence that flag durations permanently stack.", "Main-cannon wording in configuration needs its own consumer-path verification."]

Evidence ID: `73197388918548971`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-016

Confidence: Native-code verified. Current-build-compatible: True.

Burn and Poison use different target-HP bases in the inspected managed tick paths: Burn uses maximum HP; Poison without talent 148 uses missing HP capped at half maximum.

Formula: `Burn base=max(1,targetMaxHP)*0.002; Poison baseline=min(targetMaxHP-targetHP,targetMaxHP*0.5)*0.005`

Conditions: ["Managed tick path selected.", "For the stated Poison base, talent 148 absent; talent 178 may add a separate component."]

Limits: ["These are pre-source-bonus bases, not complete DPS formulas.", "Do not use caster ATK to scale every target-HP status tick."]

Evidence ID: `931023252338256111`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-017

Confidence: Supported but incomplete. Current-build-compatible: True.

Burn pressure can increase the missing-HP basis available to Poison; Poison detonation and retention equipment may exploit accumulated stacks. This is a test candidate, not a proven recursive damage loop.

Conditions: ["Target survives enough time to accumulate Poison.", "Detonation skill/effect actually executes.", "Talent 148/178 and status cap are controlled."]

Limits: ["Detonation removal, retained-half rounding, true conversion and stack-source snapshot remain unresolved.", "Burn contribution can be capped/reduced in boss modes."]

Evidence ID: `211200397511132470`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-018

Confidence: Supported but incomplete. Current-build-compatible: True.

Swordsong, Moonlit Reverie and Purifying Light form a Rend-focused candidate: application/cap increase, extra Rend resolution and threshold forced crit reinforce the target debuff, but their complete proc chain is unverified.

Conditions: ["Correct equipment/carriers; target already carries or acquires Rend.", "Purifying Light configured threshold 10 stacks; verify effective cap >=10.", "Physical-holder branch for Moonlit Reverie must inspect effective element."]

Limits: ["Do not count extra Rend resolutions as new attacks or recursive procs.", "Table maxStacks alone is not the effective cap.", "Physical conversion can change eligibility."]

Evidence ID: `1152013478178744914`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-019

Confidence: Native-code verified. Current-build-compatible: True.

Molten Core removes Freeze 100011, Chill 100005, and other buffs matched by the slow-like keywords before its additional fire hit. This directly conflicts with preserving those states for control and other state-dependent attacks.

Conditions: ["Equipped group 20000450 and valid enemy receiver.", "At least one existing buff passes IsSlowLikeBuff."]

Limits: ["The initialized exact-ID set is 100011/100005; additional name/description/tag keywords are 减速, 寒冷, 冰冻, slow, cold, freeze.", "The native helper removes matching buff records; ordering relative to other attackers and immunity still requires observation."]

Evidence ID: `195315275290681140`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-020

Confidence: Unknown or contradictory. Current-build-compatible: True.

Ice/Freeze teams can conflict with Frost Shatter and Molten Core consuming the control state needed by other attackers. The exact ordering of all Freeze consumers, guaranteed crit and Ice Burst is not yet established.

Conditions: ["Chill, Freeze and Shock tracked as distinct buff IDs.", "Record which attack sees the state before a consumer removes it."]

Limits: ["Do not equate Chill with Freeze.", "Do not model Ice Rift extra damage as recursive normal attacks.", "Freeze immunity, early break and talent behavior vary by path."]

Evidence ID: `93257658622776191`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-021

Confidence: Native-code verified. Current-build-compatible: True.

Rapid Fire extra shots invoke the normal-attack-fired dispatcher while s_inRapidFire is set; its own proc helper rejects recursion under that guard.

Conditions: ["Rapid Fire coroutine extra-shot branch runs.", "s_inRapidFire guards nested TryProcRapidFire."]

Limits: ["A callback or eligibility check is not proof another equipment effect activated.", "No universal chain/copy retrigger permission."]

Evidence ID: `520893527637954581`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-022

Confidence: Supported but incomplete. Current-build-compatible: True.

Rapid Fire plus Radiant Combat is a plausible timer engine because extra shots reach the fired dispatcher containing Streamlight; actual accepted callbacks and timer/cast throughput require isolated validation.

Conditions: ["Both groups are legal on the selected carrier.", "Extra shot remains an eligible fired callback with valid SkillCaster and positive crit."]

Limits: ["Do not multiply nominal attack rate by expected combo count without measuring scheduling.", "Cooldown floor/clipping, ready skill, mana and cast busy state limit usefulness."]

Evidence ID: `518786977802506648`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-023

Confidence: Native-code verified. Current-build-compatible: True.

Triple Hammer Frenzy group 20000510 activates BlocksAttackSpeedBonuses. Positive attack-speed investments can therefore be ineffective in the inspected ordinary attack-interval route.

Conditions: ["Holder has group 20000510.", "HeroUnit.RecalcAttackIntervalFromAttackSpeed applies the ordinary attack-speed calculation and blocking flag."]

Limits: ["Negative speed contributions are retained in the checkpoint-verified interval path.", "Does not prove summon attack timers or every animation path use the same flag."]

Evidence ID: `371498426068652526`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-024

Confidence: Native-code verified. Current-build-compatible: True.

The normal-attack cap helper returns 10 attacks/second ordinarily and positive infinity for Limit Break 20000504.

Conditions: ["Runtime normal attack speed cap helper is used."]

Limits: ["No guarantee animations/schedulers achieve infinity or arbitrary speed.", "Skill disabling is described by config but its exact automatic/innate-skill exclusions are not verified here."]

Evidence ID: `8973402951096607`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-025

Confidence: Native-code verified. Current-build-compatible: True.

Automaton Core has a success-based 0.5-second internal lockout and a cast-busy check, limiting attempts to trigger additional ultimates.

Conditions: ["Equipped group and proc conditions pass.", "nextAllowedTime<=now and ultimate not busy.", "Passive ultimate cast succeeds before nextAllowedTime is advanced."]

Limits: ["The configured proc chance is not an unlimited cast rate.", "Captain eligibility and free-mana/no-cooldown interactions need individual verification."]

Evidence ID: `437824039338785783`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-026

Confidence: Native-code verified. Current-build-compatible: True.

Critical-heal and percentage-mana restoration share an equipmentRestore object across sameVolley attacks; more projectiles do not imply one such restoration per projectile.

Conditions: ["BeginWeaponAttack receives sameVolley=true and a previous attack state."]

Limits: ["Flat resource restoration may have different frequency.", "Full carrier/copy eligibility and actual positive HP recovery are separate from the latch rule."]

Evidence ID: `808484889705233575`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-027

Confidence: Native-code verified. Current-build-compatible: True.

General damage and matching elemental damage are separate multiplicative pools in ApplyDamageBonusPools, supporting mixed-pool stat investment when both apply.

Formula: `damage = attackPower * max(0,1+damagePoints/100) * max(0,1+elementPoints/100)`

Conditions: ["The skill/damage route consumes this helper with independently derived applicable pools."]

Limits: ["This does not establish every passive/status/summon uses caster ATK or these pools.", "Physical/Ice complete scalar paths remain outside prior validated profile."]

Evidence ID: `210551276962967272`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-028

Confidence: Unknown or contradictory. Current-build-compatible: True.

All-Out Assault, Twin Star Link and other reset/shared-cooldown effects must be checked per recipient class; Captain support in the scalar cooldown mutator is not sufficient proof.

Conditions: ["Effect-specific source activation and recipient selection succeed."]

Limits: ["All-Out Assault config says two shared triggers per battle, not two per item.", "Twin Star config requires exactly two equipped characters; duplicate item semantics unresolved.", "Archangel fixed cooldown remains an explicit exception in the inspected mutator."]

Evidence ID: `1113851506810929770`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-029

Confidence: Unknown or contradictory. Current-build-compatible: True.

Thunder Mark 20000427, Moonlit Reverie 20000507, Lingering Dream 20000515 and related true/extra-hit effects cannot yet be assigned a universal recursive proc policy.

Conditions: ["Source-specific fired/resolved/direct/copy contexts must be established."]

Limits: ["A named effect and matching description do not prove native call order, recursion, source credit or boss bypass."]

Evidence ID: `868004984173560797`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-030

Confidence: Native-code verified. Current-build-compatible: True.

Ordinary percentage cooldown reduction floors computed duration at 20% of base, but flat remaining-time subtraction clamps the remaining timer at zero rather than at 20% of base. These are different operations.

Formula: `ordinaryDuration=base*max(0.2,1-reductionPoints/100); mutableRemaining=max(0,remaining-secondsRemoved)`

Conditions: ["Ordinary helper receives a finite base duration.", "For timer subtraction, recipient passes fixed-cooldown guard and has an initialized/reducible timer."]

Limits: ["Reaching zero does not itself cast a skill; mana, cast-busy state and scheduling remain separate.", "Fixed cooldown skill 300501 is rejected before subtraction."]

Evidence ID: `783436851088072389`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-031

Confidence: Native-code verified. Current-build-compatible: True.

Hen Gen passive 101802 accumulates credited mana divided by current Castle maximum mana. Every configured 25% threshold grants a step; level 3 grants 4 Lightning damage points per step capped at 60, and 10 crit points per step capped at 100.

Formula: `A += creditedMana/currentMaxMP; steps=floor((A+0.000001)/0.25); level3: lightningPoints=min(60,4*steps), critPoints=min(100,10*steps)`

Conditions: ["Wave is active; a valid active type-0 Hen Gen with passive 101802 is selected.", "Credited amount and Castle maximum MP must be positive and valid.", "Use the actual passive level; table maximum reachability remains unresolved.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["This is the passive getter contribution, not proof every attack or summon consumes it.", "Level 1 has no configured crit step.", "Maximum mana at each credit event is the denominator; this is not simply total nominal mana spent divided by a fixed baseline."]

Evidence ID: `42880281984904056`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-032

Confidence: Native-code verified. Current-build-compatible: True.

Hen Gen selects one eligible passive owner with the highest passive level. Wave start/end and selected-owner replacement reset the accumulator; multiple Hen Gen sources do not add independent ramps.

Conditions: ["SyncAllTurretsFromField runs during an active wave and finds eligible hero 1018/passive 101802.", "Only a change in selected owner identity triggers the replacement reset.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["Equal-level Hen Gen candidates keep the first encountered owner.", "Disabling an unselected source need not reset the ramp if the chosen identity stays unchanged.", "A passive-level change on the same identity is not the owner-replacement reset."]

Evidence ID: `73369028682715164`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-033

Confidence: Native-code verified. Current-build-compatible: True.

The ConsumeMpAndStartCd mana-waiver branch credits Hen Gen with configured skill cost even though it skips MP deduction. Infinite Arcane 20000451 and qualifying Frost Blessing 20000443 can activate that waiver.

Formula: `waived branch: creditedMana=configuredMpCost; paid Castle branch: creditedMana=oldMP-newMP`

Conditions: ["Cast reaches SkillCaster.ConsumeMpAndStartCd with ShouldIgnoreSkillMpCost=true.", "A Castle exists; configured cost is positive; Hen Gen passive credit eligibility passes.", "Frost Blessing requires IsHeroElement(Ice); Infinite Arcane requires its equipment group.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["Other free-cast mechanisms are not automatically credited by this branch.", "No proof here for Infinite Arcane cooldown-reset probability or recursive casting.", "Paid Castle consumption credits actual deducted MP; insufficient-MP failure does not count.", "Hen Gen active mana waiver is restricted to eligible type-0 heroes with runtime buff 10180103."]

Evidence ID: `1072421585843147148`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-034

Confidence: Native-code verified. Current-build-compatible: True.

Hen Gen active target eligibility accepts slot content types 0, 1 and 3, excluding Captain type 2. Native runtime buff IDs 10180101/10180102/10180103 select levels 1/2/3; active unexpired buffs enable the Lightning override.

Formula: `configured duration: level1 3 seconds, level2/3 5 seconds; mana waiver only runtimeBuffId=10180103 and IsActiveHeroSlot`

Conditions: ["Wave active; valid eligible unit; active unexpired runtime buff is present.", "Application rechecks target eligibility after the arrival coroutine.", "Native effective-element getter must reach this override.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["These runtime buff IDs are synthesized/native IDs absent from BuffConfig; do not join them to unrelated table rows.", "Character-element getter has an earlier override with higher precedence.", "Do not assume all 17 units or free-roaming summons are converted.", "Arrival animation/coroutine can delay recipient buff application; configured duration is not an instant common cast-time window.", "Conversion eligibility does not grant mana waiver to type-1/type-3 units."]

Evidence ID: `722489819391921953`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-035

Confidence: Native-code verified. Current-build-compatible: True.

Time Bard passive 100602 chooses one highest-level eligible Bard and assigns its cooldown-reduction points to the other occupied type-0 hero slots in that source's three-slot row. The source is excluded, so at most two other heroes receive this passive.

Formula: `rowStart=3*floor((slotIndex-1)/3)+1; configured points level1/2/3=10/15/20`

Conditions: ["Source slot contentType=0, occupied, valid hero 1006 and final passive group 100602.", "Recipient is another occupied type-0 slot in the selected source row.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["Captains, towers, other rows and the selected Bard itself are excluded.", "Equal-level candidates replace the previous candidate, so the last encountered source wins.", "Different from Command Aura world-Y proximity; this uses slot-index row arithmetic.", "Actual level-3 availability remains unresolved."]

Evidence ID: `1146357687810216814`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-036

Confidence: Native-code verified. Current-build-compatible: True.

Time Bard passive points enter the ordinary ultimate cooldown-reduction total additively. This is duration scaling, distinct from Time Bard active or Radiant Combat subtracting remaining time.

Formula: `ordinaryDuration=base*max(0.2,1-(otherReductionPoints+tempoPoints)/100)`

Conditions: ["Recipient qualifies for passive 100602 and its ordinary cooldown calculation consumes GetUltimateCooldownReducePercentPointsTotal.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["Ordinary duration is floored at 20% of base in the inspected helper.", "No claim that passive reapplication instantly subtracts from an already running timer.", "Bard cannot use its own passive as a self-cooldown loop; another selected Bard can affect it if eligible."]

Evidence ID: `420642228839109964`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-037

Confidence: Native-code verified. Current-build-compatible: True.

Shared summon equipment getters enumerate current occupied hero or turret entries from HeroSlot slots without row or summoner-ownership filtering. An eligible equipment carrier need not be the summon producer.

Conditions: ["Friendly HeroSlot enumeration returns a valid occupied current hero, otherwise a valid occupied current turret.", "Equipment group occurrences resolve on that returned unit.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["The iterator prefers a valid occupied hero over turret in a slot; it does not yield both.", "No explicit slot-content-type filter here does not prove every unit can legally carry every item.", "Benched inventory and arbitrary free-roaming summons are not enumerated by this slot iterator."]

Evidence ID: `374423392063327997`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-038

Confidence: Native-code verified. Current-build-compatible: True.

Summon Count 20000486 and Advanced Summoning 20000514 each add one per eligible equipment occurrence to the equipment count getter. The dispatcher adds a separate support-4016 contribution unless a nonnegative GM override replaces the result.

Formula: `equipmentCountBonus=copies(20000486)+copies(20000514); dispatcher=GMOverride if >=0 else equipmentBonus+support4016Contribution`

Conditions: ["Current configured per-stack parameter is 1 and equipment occurrences are enumerated.", "For normal gameplay composition, the GM override must be inactive.", "Producer must actually call the shared count getter.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["Support-4016 contribution formula and eligibility are not fully traced here.", "No cap in this aggregation proves neither uncapped producer population nor absence of later replacement.", "A GM test override bypasses normal gear/support composition."]

Evidence ID: `386447916298811111`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-039

Confidence: Native-code verified. Current-build-compatible: True.

SummonerStatResolver.SetupSummonUnit adds global summon gear points and the highest eligible 100402 passive contribution into one HP/ATK setup pool. It applies the resulting factor to both initialized HP and attack, rather than multiplying these two bonuses separately.

Formula: `setupFactor=1+max(0,30*copies(20000485)+30*copies(20000513)+maxEligible100402Points)/100; level3 100402 plus one 30-point item => 1.75`

Conditions: ["Summon uses SetupSummonUnit.", "Eligible active passive 100402 sources and equipment carriers are present at setup.", "Actual passive level determines configured 25/35/45 points.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["Do not apply the same setup pool again as an independent per-hit multiplier.", "Preexisting summons need not update when a carrier changes; this finding establishes the setup snapshot only.", "Base growth, source-specific attack scaling and other multipliers remain separate.", "Actual level-3 reachability is not established by config alone."]

Evidence ID: `596118706281242366`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-040

Confidence: Native-code verified. Current-build-compatible: True.

SummonUnit.Init adds Advanced Summoning lifetime only when the base configured lifetime is positive. It reads the bonus during initialization and derives its lifetime-related decay fields from that initialized result.

Formula: `initializedLifetime=positiveBaseSeconds+TreasureDemonWhisperExtra+copies(20000514)*1`

Conditions: ["Summon follows SummonUnit.Init and base lifetime milliseconds/1000 >0.", "Global equipment occurrences resolve at initialization.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["Zero-base-lifetime summons are not converted to timed summons by this branch.", "Additional Treasure Demon Whisper lifetime is a separate addend.", "Death, replacement, recycle and combat HP loss can shorten observed lifetime."]

Evidence ID: `682707866141786183`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-041

Confidence: Native-code verified. Current-build-compatible: True.

Summon Frenzy 20000513 adds 50 movement-speed points per eligible global copy through the summon controller initialization route. This parameter is movement speed, not attack speed.

Formula: `movementBonusFactor=1+max(0,50*eligibleCopies(20000513))/100 at initialization`

Conditions: ["Summon uses CombatSummonController.Init and the shared movement-speed getter.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["No attack-frequency multiplier follows from this movement parameter.", "Pathing, travel distance, collision and target availability can limit its benefit."]

Evidence ID: `420794132148939737`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-042

Confidence: Native-code verified. Current-build-compatible: True.

Three traced summon routes consume the shared count bonus: 101402.TrySpawn resolves summon 7011, 102801.Fire uses configured SummonNum (currently 3), and each 100401.SpawnFireElement invocation requests one plus bonus of summon 7003.

Formula: `101402 requestCount=baseArgument+max(0,globalBonus); 102801 requestCount=positiveSummonNumOr3+max(0,globalBonus); 100401 helper requestCount=1+max(0,globalBonus)`

Conditions: ["Corresponding native producer executes and shared count bonus is sampled.", "102801 uses positive configured SummonNum, falling back to 3 if not positive.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["102801 description parameters 2/3/4 are not the SummonNum field consumed by this native route; do not substitute 4 at table level 3.", "100401 count is per helper invocation, not a proven whole-cast total; upstream invocation count is unverified.", "Other producer paths and surviving-population caps remain open."]

Evidence ID: `833187359370861080`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## SYN-043

Confidence: Native-code verified. Current-build-compatible: True.

Frost Blessing element eligibility checks the effective character element first, then falls back to the runtime base hero element on mismatch. An originally Ice hero converted to Lightning can therefore retain this mana-waiver eligibility.

Conditions: ["Holder has Frost Blessing 20000443.", "IsHeroElement(Ice) sees either matching effective character element or matching runtime base element.", "Cast reaches the inspected mana-waiver path.", "Use matching GameAssembly/metadata hashes and the cited native path.", "Use actual runtime skill levels; intersect equipment candidates with independently verified equip legality."]

Limits: ["Do not generalize this fallback to all native-element-restricted effects.", "Runtime base element availability is required for the fallback."]

Evidence ID: `941225943684452607`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## balance-read-is-income

Confidence: Unknown or contradictory. Current-build-compatible: True.

GetCount and CallExpChangedEvent are balance/total reads or notifications, not accepted award amounts.

Evidence ID: `759612779946196487`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## cadence.attack-interval

Confidence: Native-code verified. Current-build-compatible: True.

For positive runtime base APS, attack speed point sources add; multiplier floors at 0.05. The resulting APS is limited by the weapon speed cap. Blocking gear discards positive contributions source by source while retaining penalties.

Formula: `attackCD = 1/min(normalAttackSpeedLimit, runtimeBaseAPS * max(0.05,1+applicableSpeedPoints/100))`

Evidence ID: `561151099975965958`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## cadence.scheduler

Confidence: Unknown or contradictory. Current-build-compatible: True.

CombatAttackCadence.Advance maintains cycle/event state, cancellation, next-start timing and an event budget. One interval is not sufficient to predict exact first-hit or backlog catch-up timing.

Evidence ID: `407603705091699298`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## cadence.speed-limit

Confidence: Native-code verified. Current-build-compatible: True.

Ordinary normal-attack speed limit is 10 attacks/s. Group 20000504 returns positive infinity from the cap helper.

Formula: `limit = hasSkillGroup(20000504) ? Infinity : 10`

Evidence ID: `149290509877185196`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.contributor-sum

Confidence: Native-code verified. Current-build-compatible: True.

Registered CastleBonus contributors are summed field by field. EquipmentTotal is the subset marked equipment. Registration/removal, rather than ownership in the save, determines participation.

Formula: `total[field] = sum(registeredContributors[field])`

Limits: ["This proves the aggregation layer, not that every saved or summoned unit registers."]

Evidence ID: `191108177882153507`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.deployed-eligibility

Confidence: Supported but incomplete. Current-build-compatible: True.

Castle equipment registration uses HeroStatSystem.PushCastleHpBonus, not PushTeamBonuses (which targets TeamStatBonusManager). It rejects panel previews and requires a usable HeroBase/equipment resolver, enableEquipSnapshot and Castle manager. Disable, destroy and SetPanelPreview call ReleaseGlobalBonusContributions. Exact creation/registration eligibility for every hero/tower/captain/summon class remains inferred.

Limits: ["Previous use of PushTeamBonuses as the direct Castle registration entry point is contradicted: its manager is TeamStatBonusManager."]

Evidence ID: `11074552356338072`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.flame-gem-live-source-7003

Confidence: Native-code verified. Current-build-compatible: True.

Treasure31 was equipped in slot4; the successful battle-start check queued group30000031 requesting two7003 summons. Two distinct7003 objects with null sourceHero traversed the shared spawn/setup/init route.

Formula: `requestedCount = 1 + max(0, GetGlobalSummonCountBonus()); observed requestedCount=2`

Conditions: ["TreasureManager exists and IsInited; TryGetEquippedSlot(31) true; !_spawnedThisBattle; !_spawnInProgress; WaveSpawner.InWave. Observed states satisfy these gates; source of global count bonus is not isolated."]

Limits: ["First complete paired battle only. Later samples include generation0 and missing Init coverage; do not claim continuous coverage for the full user-reported60seconds.", "SourceHero is null; typed positive controls are from earlier hero-owned summon probes, not this ownerless object.", "Unrelated contributor key -2200452 changes total HP points by30 between the two spawns (seq2421/2441); equipment pool stays unchanged. Only within-callback pool comparisons support the zero direct-delta claim.", "Pre-disable sample is before OnDisable, not a measured post-disable pool result.", "First failed trial remains valid negative evidence with unknown gate failure. Tooltip fire-damage-only report does not establish exclusivity or fire damage formula.", "Global exclusion of other summon routes, deferred owner-level contributions and intrinsic lifetime are unverified."]

Evidence ID: `1074762714077422025`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.flame-gem-trial-no-spawn

Confidence: Configuration verified. Current-build-compatible: True.

During the captured trial, FireGem.OnBattleStarted executed but no opening summon request or summon7003 lifecycle event was recorded. Only7008/7011/7013 numbered summon calls were observed. This confirms a negative observation, not that Flame Gem universally cannot summon or that its fire-damage effect is proven.

Conditions: ["Recorded trial window and instrumented callbacks only; exact equipped treasure ID and failed native gate were not captured."]

Limits: ["The initial observer recorded neither TreasureManager.Equip arguments nor TryGetEquippedSlot result. It cannot identify which gate rejected the request.", "User-reported fire visuals and the UI damage description are retained as conflicting evidence, not proof of runtime summonId7003.", "Loaded TreasureManager config still maps31 to30000031; current data were read after restoration, not during the equip.", "No Castle eligibility conclusion can be made for7003."]

Evidence ID: `5694554254562084`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.hp

Confidence: Native-code verified. Current-build-compatible: True.

Castle HP applies the shared flat pool before the shared HP percent pool.

Formula: `maxHP = max(1, (max(1, baseMaxHP) + total.hpFlat) * (1 + total.hpPctPoints/100))`

Evidence ID: `1138421713856747868`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.hp-transition-binary32

Confidence: Native-code verified. Current-build-compatible: True.

ApplyCastleHpBonusNow uses binary32 arithmetic for shared max HP. fillToFull sets HP to new max. Otherwise it preserves previous HP/maxHP ratio when old max>0, uses ratio1 otherwise, multiplies by new max and clamps to[0,newMax]. It does not round to integer HP in this method.

Formula: `newMax=max(1,F32(F32(max(1,base)+flat)*F32(F32(points/100)+1))); hp=fillToFull?newMax:clamp(F32(newMax*(oldMax>0?F32(oldHp/oldMax):1)),0,newMax)`

Evidence ID: `499917239563201077`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.hr01-flame-gem-test-source

Confidence: Native-code verified. Current-build-compatible: True.

The save/configuration/native handler identify treasure31 and a guarded30000031 queue path. The completed trial did not exercise that queue or capture summon7003, so suitability as a currently functioning live summon source is unverified. Native handler existence alone does not prove activation. Follow-up flame-success-result.json confirms live activation for the second trial; the first trial remains inconclusive.

Formula: `1+max(0,PassiveSkillDispatcher.GetGlobalSummonCountBonus())`

Conditions: ["TreasureManager exists and byte at manager+0x28 is nonzero. TryGetEquippedSlot(31,out slot)0x816620 returns true. Both FireGem static guard bytes at+0 and+1 are zero. Referenced battle-state static byte at+8 is nonzero; semantic field name is not independently resolved here."]

Limits: ["The English label comes from archived localization; numeric IDs and native code determine the test source.", "Owned gear called Summon/Advanced Summoning is described as modifying count, not a proven new elemental-spawn trigger. Do not substitute it for Flame Gem.", "A new battle is requested to exercise the guarded opening handler; simply equipping during an existing battle is not equivalent.", "The initial observer recorded neither TreasureManager.Equip arguments nor TryGetEquippedSlot result. It cannot identify which gate rejected the request.", "User-reported fire visuals and the UI damage description are retained as conflicting evidence, not proof of runtime summonId7003.", "Loaded TreasureManager config still maps31 to30000031; current data were read after restoration, not during the equip.", "No Castle eligibility conclusion can be made for7003."]

Evidence ID: `364301560726487054`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.live-archangel-nonzero-eligibility

Confidence: Native-code verified. Current-build-compatible: True.

After the reported Ever Faith equip, Archangel registers96 HP points,4 general DR points,15 each boss/melee/ranged DR points, and zero in other CastleBonus fields. Each raw field equals the immediate Total and EquipmentTotal delta on equip, negative delta on bench and positive delta on redeploy. New instance key is used. Both equipment and settled total/HP return exactly. This resolves nonzero eligibility for this captain/setup.

Formula: `Observed contribution={hpPctPoints:96,dmgReducePctPoints:4,bossDmgReducePctPoints:15,meleeDmgReducePctPoints:15,rangedDmgReducePctPoints:15,otherFields:0}; equip/redeploy delta=contribution; bench delta=-contribution.`

Conditions: ["Archangel3005, non-preview with enableEquipSnapshot=true, reported Ever Faith HP50+46 item, otherwise unchanged same-slot test."]

Limits: ["Captain exclusion inferred from the previous zero-valued Archangel bonus is contradicted by this nonzero registration.", "A separate temporary30 HP-point contributor changes overall maxHP between lifecycle events; immediate equipment deltas and settled totals disambiguate it."]

Evidence ID: `1148221477621567884`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.live-archangel-registration

Confidence: Native-code verified. Current-build-compatible: True.

Observed deployed Archangel calls PushCastleHpBonus and SetEquipmentContributor with a zero-valued 12-field bonus. Bench ReleaseGlobalBonusContributions clears old key -13994; redeployment registers key -981206. Neither operation immediately changes either Castle pool. This confirms this captain registration lifecycle, not a nonzero equipment effect or captain exclusion.

Formula: `Observed bonus[field]=0 for all 12 CastleBonus fields; Release clears old contributor key; redeploy SetEquipmentContributor uses a new instance key.`

Conditions: ["Observed Archangel3005, _isPanelPreview=false, enableEquipSnapshot=true, same slot and unchanged equipment as reported by user."]

Limits: ["A zero pool delta cannot establish that captains are excluded: this Archangel explicitly calls SetEquipmentContributor.", "The separate 30-point HP fluctuation belongs to non-equipment key -2200452, not the observed Archangel equipment key."]

Evidence ID: `382843073464991713`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.live-solar-eligibility

Confidence: Native-code verified. Current-build-compatible: True.

Controlled benching of equipped Solar removed its Castle equipment contribution; redeployment in the same slot restored Total and EquipmentTotal exactly with a new instance key. Panel-preview calls changed neither pool. Raw contribution was 225.8000030517578 HP points, 22 general DR, 29.899999618530273 boss and ranged DR, and 15 melee DR; other fields zero. Confirms this setup only.

Formula: `For each observed pool/field: beforeBench-afterBench = afterRedeploy-beforeRedeploy; afterRedeploy = beforeBench. Raw contribution and aggregate differences are not necessarily identical in binary32.`

Conditions: ["Observed Solar2013, non-preview, enableEquipSnapshot=true, unchanged gear and slot."]

Limits: ["Treating displayed decimal points or a raw contributor as an exact binary64 aggregate delta would disagree with the recorded binary32 pools."]

Evidence ID: `1081947755812504833`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.live-summon-boundaries-7008-7011-7013

Confidence: Live-game verified. Current-build-compatible: True.

During the captured lifecycle callbacks for summons7008/7011/7013, Castle Total and EquipmentTotal did not change, and no Castle contributor callback was nested inside the instrumented SummonUnit callbacks. Paired Init-to-OnDisable lifetimes identify actual spawned/despawned instances. This confirms the measured boundaries only; it does not prove all summon-related contributions are absent.

Formula: `For every retained lifecycle callback: after.Total[field]=before.Total[field] and after.EquipmentTotal[field]=before.EquipmentTotal[field].`

Conditions: ["Observed existing lineup; summon7008 sourceHeroId1031,7011 sourceHeroId1014,7013 sourceHeroId1012; Init/OnEnable/OnDisable/RecycleNow instrumented. No forced spawns or gameplay writes."]

Limits: ["Zero immediate delta is not proof of absent component or absent deferred registration. OnEnable can expose identity retained from a previous pooled lifetime; use post-Init identity and generation for pairing."]

Evidence ID: `248651915321447930`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.live-war-giant-eligibility

Confidence: Live-game verified. Current-build-compatible: True.

In the controlled equipped War Giant test, benching removed its Castle equipment contribution; redeploying the same hero in the same slot restored it exactly under a new instance contributor key. Preview PushCastleHpBonus calls with _isPanelPreview=true did not change EquipmentTotal. This establishes eligibility for this observed hero/setup, not all classes.

Formula: `bench: Total and EquipmentTotal minus observed contribution; redeploy: add same contribution exactly`

Conditions: ["Observed War Giant1031 with enableEquipSnapshot=true and unchanged gear/slot."]

Evidence ID: `839984129471444676`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.mana

Confidence: Native-code verified. Current-build-compatible: True.

Castle maximum MP uses a different order from HP: percentage applies to base MP, then flat MP is added. No numeric gear MP attribute ID was found; this is a global manager field rule.

Formula: `maxMP = max(1, baseMaxMP * (1 + total.mpPctPoints/100) + total.mpFlat)`

Evidence ID: `382001357877121687`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.registration-lifecycle

Confidence: Native-code verified. Current-build-compatible: True.

PushCastleHpBonus rejects _isPanelPreview, checks enableEquipSnapshot, gathers HP/DR/recovery fields and calls CastleStatBonusManager.SetEquipmentContributor. OnDisable, OnDestroy and SetPanelPreview route to ReleaseGlobalBonusContributions, which removes the saved key from the cached Castle manager when the key is nonzero and manager is valid. This is a method-level lifecycle rule, not proof every unit class owns/calls the component.

Evidence ID: `1126617272969047798`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.summon-component-composition-7008-7011-7013

Confidence: Live-game verified. Current-build-compatible: True.

Sampled summons7008/7011/7013 contain no HeroStatSystem or HeroEquipStatResolver on their own object, inactive-inclusive child hierarchy or parent chain at recorded stages. The same typed queries find both components on their source heroes1031/1014/1012. The sampled7013 Ice Pillar lacks CombatSummonController, whereas7008/7011 have it.

Conditions: ["Exact build and observed source/skill profiles in summon-profiles.json; post-Init/pre-disable samples for all three and post-controller-Init for7008/7011."]

Limits: ["SummonUnit is also present on an anonymous CaptainController body with empty summonId. Do not equate the component type with a numbered summon or infer captain gear exclusion.", "Samples are not continuous component monitoring and do not cover every prefab or external owner-level effect."]

Evidence ID: `784097126370638244`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.summon-components-7003

Confidence: Native-code verified. Current-build-compatible: True.

Two captured7003 lifecycles have CombatSummonController and no HeroStatSystem or HeroEquipStatResolver on self/descendants/ancestors at three sampled stages. Selected spawn/setup callbacks preserve Castle pools and contain no Castle contributor callback.

Conditions: ["Only the six samples and selected callbacks in the bounded fixture; no whole-battle constant-pool or post-disable claim."]

Limits: ["First complete paired battle only. Later samples include generation0 and missing Init coverage; do not claim continuous coverage for the full user-reported60seconds.", "SourceHero is null; typed positive controls are from earlier hero-owned summon probes, not this ownerless object.", "Unrelated contributor key -2200452 changes total HP points by30 between the two spawns (seq2421/2441); equipment pool stays unchanged. Only within-callback pool comparisons support the zero direct-delta claim.", "Pre-disable sample is before OnDisable, not a measured post-disable pool result.", "First failed trial remains valid negative evidence with unknown gate failure. Tooltip fire-damage-only report does not establish exclusivity or fire damage formula.", "Global exclusion of other summon routes, deferred owner-level contributions and intrinsic lifetime are unverified."]

Evidence ID: `649916776799209942`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.summon-no-duplicate-owner-gear-observed-profiles

Confidence: Supported but incomplete. Current-build-compatible: True.

For the observed profiles, each summon should not be assigned another copy of its source hero Castle equipment contribution: sampled summon hierarchies lack the registration components and their observed spawn/lifecycle scopes did not register or alter Castle pools. Owner registration remains separate.

Formula: `additionalSelfCastleEquipmentContribution = 0 for observed compatible profiles only`

Conditions: ["Profiles and component state match summon-profiles.json; build hashes match; no new prefab, deferred component or owner-level contribution path is assumed."]

Limits: ["This remains inferred as a continuous simulation rule; evidence confirms sampled component state and observed callbacks, not every future/deferred path."]

Evidence ID: `410495049715478355`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.summon-self-contribution-7003

Confidence: Supported but incomplete. Current-build-compatible: True.

Observed ownerless7003 profile appears to add no direct Castle equipment contribution. Keep this conditional inference disabled for automatic calculator rules.

Formula: `selfEquipmentContribution = 0 (conditional inferred profile)`

Conditions: ["Same build, component profile and creation route; does not suppress independent hero/global contributions."]

Limits: ["First complete paired battle only. Later samples include generation0 and missing Init coverage; do not claim continuous coverage for the full user-reported60seconds.", "SourceHero is null; typed positive controls are from earlier hero-owned summon probes, not this ownerless object.", "Unrelated contributor key -2200452 changes total HP points by30 between the two spawns (seq2421/2441); equipment pool stays unchanged. Only within-callback pool comparisons support the zero direct-delta claim.", "Pre-disable sample is before OnDisable, not a measured post-disable pool result.", "First failed trial remains valid negative evidence with unknown gate failure. Tooltip fire-damage-only report does not establish exclusivity or fire damage formula.", "Global exclusion of other summon routes, deferred owner-level contributions and intrinsic lifetime are unverified."]

Evidence ID: `522452010552761352`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## castle.summon-spawn-callers-7008-7011-7013

Confidence: Native-code verified. Current-build-compatible: True.

Live callers distinguish three source routes.7008:SkillGroup_103101.SpawnConfiguredSummons→SpawnCombatSummonAt→SetupSummonUnit→SummonUnit.Init.7011:SkillGroup_101402.TrySpawn→same shared route.7013:SkillGroup_101201.SetupSummonFromSummonRow→SetupSummonUnit→SummonUnit.Init.7008/7011 also call CombatSummonController.Init from the shared spawn function. Observed instrumented spawn/setup callbacks preserved Castle pools and had no nested Castle contributor callbacks.

Conditions: ["Successful sampled spawns in the recorded running lineup; only the explicitly instrumented synchronous scopes are covered."]

Limits: ["Earlier lifecycle-only observations could not identify spawn callers; these explicit routes supersede that limitation for three profiles only.", "TrySpawnCombatSummon0x5c9010 was instrumented but not exercised by these routes; do not claim its coverage.", "The live Init entry is observer-patched; cited call-site bytes are independently disk-verified."]

Evidence ID: `439252223546108665`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## config.wiki-conflicts

Confidence: Configuration verified. Current-build-compatible: True.

Independent comparison finds 10 differing skill rows between archived wiki exports and packaged tables. Loaded game dictionaries establish the runtime values for compared fields. Skill100601 CD is45000ms in the running game, wiki30000ms.

Limits: ["{\"table\":\"SkillConfig\",\"id\":109,\"groupId\":100601,\"fields\":{\"CD\":{\"wiki\":30000,\"packaged\":45000}}}", "{\"table\":\"SkillConfig\",\"id\":110,\"groupId\":100601,\"fields\":{\"CD\":{\"wiki\":30000,\"packaged\":45000}}}", "{\"table\":\"SkillConfig\",\"id\":764,\"groupId\":100601,\"fields\":{\"CD\":{\"wiki\":30000,\"packaged\":45000}}}", "{\"table\":\"SkillConfig\",\"id\":144,\"groupId\":101401,\"fields\":{\"CD\":{\"wiki\":15000,\"packaged\":20000},\"InitCD\":{\"wiki\":5000,\"packaged\":6000}}}", "{\"table\":\"SkillConfig\",\"id\":145,\"groupId\":101401,\"fields\":{\"CD\":{\"wiki\":15000,\"packaged\":20000},\"InitCD\":{\"wiki\":5000,\"packaged\":6000}}}", "{\"table\":\"SkillConfig\",\"id\":780,\"groupId\":101401,\"fields\":{\"CD\":{\"wiki\":15000,\"packaged\":20000},\"InitCD\":{\"wiki\":5000,\"packaged\":6000}}}", "{\"table\":\"OtherSkillConfig\",\"id\":226,\"groupId\":20000512,\"fields\":{\"EffectParam\":{\"wiki\":\"200000\",\"packaged\":\"20000\"}}}", "{\"table\":\"OtherSkillConfig\",\"id\":91,\"groupId\":30000021,\"fields\":{\"EffectParam\":{\"wiki\":\"1\",\"packaged\":\"10\"}}}", "{\"table\":\"OtherSkillConfig\",\"id\":120,\"groupId\":30000062,\"fields\":{\"EffectParam\":{\"wiki\":\"500\",\"packaged\":\"1000\"}}}", "{\"table\":\"OtherSkillConfig\",\"id\":168,\"groupId\":40000045,\"fields\":{\"EffectParam\":{\"wiki\":\"100\",\"packaged\":\"10\"}}}"]

Evidence ID: `925153043268997688`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## cooldown.complete-schedule

Confidence: Supported but incomplete. Current-build-compatible: True.

ComputeFinalCooldownSeconds applies the ordinary floor then adds a separate duration from callee 0x845d50; HeroUnit can also pass through TwinStarChain shared cooldown. Initial CD, mana availability, cast busy state and gear overrides remain separate.

Evidence ID: `53671448899327339`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## cooldown.core-overload

Confidence: Native-code verified. Current-build-compatible: True.

For an eligible defense tower carrying group 20000461, the special cooldown helper applies max(0,1-p/100) to its input cooldown. It does not divide by (1+p/100).

Formula: `out = inputCooldown * max(0,1-max(0,parsedPercentPoints)/100)`

Evidence ID: `1034978588235180064`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## cooldown.helper

Confidence: Native-code verified. Current-build-compatible: True.

Ordinary reduction helper clamps cooldown reduction to a minimum 20% of base duration; negative reduction increases duration.

Formula: `base<=0 ? 0 : base*max(0.2,1-reductionPoints/100)`

Evidence ID: `916048750254579968`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## currency.acceptance

Confidence: Supported but incomplete. Current-build-compatible: True.

AddInternal gates stackable grants through DemoDiamondLimit.AllowedGain 0x67bbe0 before AddStackableItem. That gate uses WarehouseData.AllowedGain 0x629720 and has a demo-mode conditional limit of 100000; do not count wrapper input.

Evidence ID: `902280199435629506`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## currency.ids

Confidence: Supported but incomplete. Current-build-compatible: True.

Gold uses item string 1; victory Diamonds use item string 2. Numeric-looking IDs are strings, not enum integers.

Evidence ID: `329189462507303675`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## currency.stackable-commit

Confidence: Supported but incomplete. Current-build-compatible: True.

AddStackableItem(String itemId, Int64 addCount) -> Int64 at 0x729710 clamps via WarehouseData.AllowedGain, writes dictionary via 0x1d63090, returns accepted Int64, or zero on rejection.

Evidence ID: `864769892348087364`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## damage.bonus-pools

Confidence: Native-code verified. Current-build-compatible: True.

Damage and elemental percent-point pools are clamped separately and multiplied in ApplyDamageBonusPools.

Formula: `attackPower * max(0,1+damagePoints/100) * max(0,1+elementPoints/100)`

Evidence ID: `674991739965183598`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## damage.combined-mitigation

Confidence: Native-code verified. Current-build-compatible: True.

Combined helper adds nonnegative penetration after defense times resistance; it is not implemented as defense*(1-resistance+penetration).

Formula: `max(0,1000/(1000+max(0,defense))*(1-resist01)+max(0,penetration01))`

Evidence ID: `162860781949223221`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## damage.complete-order

Confidence: Unknown or contradictory. Current-build-compatible: True.

The complete universal damage formula is unresolved. HeroStatSystem.ComputeHeroSkillDamageForPurpose, projectile snapshot application and SimpleEnemy incoming pipeline have distinct branches. Do not multiply every named bonus indiscriminately.

Evidence ID: `679769549867313460`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## damage.defense

Confidence: Native-code verified. Current-build-compatible: True.

Defense helper has denominator 1000, not 100.

Formula: `1000/(1000+max(0,effectiveDefense))`

Evidence ID: `94600991271713736`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## damage.independent-resistance

Confidence: Native-code verified. Current-build-compatible: True.

The independent component is added after defense mitigation, but its percentage-derived part still includes the elemental remaining-damage multiplier. Positive penetration defers that multiplier to this branch; zero penetration applied it earlier. It is not a universal resistance-bypassing true-damage rule.

Formula: `independent=max(0,Q*(penetration>0?max(0,1-resist):1)*points/100+flat)`

Limits: ["Supersedes any interpretation of independent damage as a multiplicative final bonus or universally resistance-free damage."]

Evidence ID: `1035324479713593686`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## damage.minimum-one

Confidence: Native-code verified. Current-build-compatible: True.

Positive sub-one damage is raised to one by DamageClampRules; nonpositive input is returned unchanged. The incoming path calls this before FrozenDamage64.

Formula: `damage<=0 ? damage : max(1,damage)`

Evidence ID: `331271176774422099`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## damage.scalar-profile

Confidence: Native-code verified. Current-build-compatible: True.

For the explicitly supplied Fire/Lightning/Poison scalar profile, attack/damage/element pools and coefficient precede critical and supplied conditional multipliers. Zero and positive handbook penetration use different resistance placement. This does not derive gear or missing conditional bonuses.

Formula: `A=flat*max(0,1+ATKpoints/100); B=A*max(0,1+D/100)*max(0,1+E/100)*coefficient*rate; R=1-resist; Q=B*(penetration>0?1:max(0,R))*crit*product(conditionalMultipliers); I=max(0,Q*(penetration>0?max(0,R):1)*independentPoints/100+independentFlat); final=max(0,Q*(penetration>0?max(0,defenseMultiplier*R+penetration):defenseMultiplier)+I)`

Limits: ["Preliminary formulas that applied resistance twice failed live comparisons; failure evidence is retained in research/damage-stage-comparison.json."]

Evidence ID: `585194084974380249`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## damage.true

Confidence: Unknown or contradictory. Current-build-compatible: True.

True damage accounting has a separate AllocateActualTrueDamage path. Whether each true-damage source bypasses final boss resistance, damage clamps, caps and transfer modifiers must be verified per source.

Evidence ID: `377401035516969359`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## diamond.add-identity

Confidence: Supported but incomplete. Current-build-compatible: True.

0x7297e0 is BackpackManager.Add; it forwards to AddInternal 0x728880. 0x729e60 is BackpackManager.GetCount, not a mutation.

Evidence ID: `693221950473979511`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## exp.pool

Confidence: Supported but incomplete. Current-build-compatible: True.

GrantExpRewards directly writes CastleData.castleExp at offset 0x18 using AllowedGain return. The following notification passes the new total, then requests deferred save. This is castle EXP, not hero EXP.

Evidence ID: `281967702074073829`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## gear.auto-core-icd

Confidence: Native-code verified. Current-build-compatible: True.

Auto Core returns while nextAllowedTime>now or ultimate cast is busy; it attempts a passive ultimate cast and only after success sets nextAllowedTime=now+0.5 seconds.

Formula: `successfulPassiveCast => nextAllowedTime = now+0.5`

Evidence ID: `500746469199243046`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## gear.recursion

Confidence: Unknown or contradictory. Current-build-compatible: True.

There is no verified universal rule that bonus hits, chains and automatic skills retrigger all equipment. Separate fired/resolved/direct/copy contexts and recursion guards exist; a call to TryProc is not activation.

Evidence ID: `782990615502131014`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## gold.deferred

Confidence: Supported but incomplete. Current-build-compatible: True.

CoinDrop.GrantAndRecycle accumulates pending coin Gold and calls TryFlushPendingCoinGoldIfReady. FlushPendingCoinGoldInternal clears pending accumulator, applies transformation 0xc8cc20 and AllowedGain then writes Gold dictionary directly, bypassing Backpack.Add.

Evidence ID: `452455585218174567`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## gold.deferred-runtime

Confidence: Unknown or contradictory. Current-build-compatible: True.

No pending-batch Gold commits observed during the 30-second diagnostic. Batch acceptance, provenance, timing and transform semantics remain unvalidated at runtime.

Evidence ID: `400328293611494240`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## gold.immediate

Confidence: Supported but incomplete. Current-build-compatible: True.

SimpleEnemy.GrantGoldRewards immediate branch clamps requested reward to signed Int32 max before Backpack.Add. Terminal accepted return is the capture candidate, not computed preview.

Evidence ID: `467120265192828504`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## mitigation.attacker-classification

Confidence: Unknown or contradictory. Current-build-compatible: True.

Exact elite/boss and ranged classification for every attack path remains unverified. Do not infer ranged from projectile visuals or stack Elite+Ranged.

Evidence ID: `498659943224515821`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## mitigation.binary32-order

Confidence: Native-code verified. Current-build-compatible: True.

ApplyFromStatBonus and the inlined ApplyIfCastleTarget arithmetic use scalar binary32 add/div/sub/mul stages, not integer rounding or one final JavaScript double calculation. Calculator requires independently observed flags. Nonfinite/overflow inputs are outside this supported profile.

Formula: `F32(raw * F32(1-rateGeneral)), clamp nonnegative, then F32(product * F32(1-rateSpecial)), clamp nonnegative; rate uses F32(P / F32(P+100))`

Evidence ID: `978982237940427466`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## mitigation.categories

Confidence: Native-code verified. Current-build-compatible: True.

Elite/Boss takes precedence over attack range. Only one special pool is used, multiplied with general mitigation.

Formula: `s = isEliteOrBoss ? max(0,elite) : isRanged ? max(0,ranged) : max(0,melee); final=max(0,max(0,raw*(1-rate(general)))*(1-rate(s)))`

Evidence ID: `857743972203273279`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## mitigation.elite-predicate

Confidence: Native-code verified. Current-build-compatible: True.

MonsterRareUtility.IsEliteOrBossForDamage returns false for an invalid enemy; true when runtime monsterRare>=2; otherwise it returns the valid GetComponentInParent<MonsterEnhancementRuntime> result’s _isEnhanced flag (offset0x2d), or false if absent. It does not directly test SimpleEnemy.isBoss. The ranged flag remains SimpleEnemy.isRanged. Parent-enhancement-only eligibility is native-confirmed but not observed in these live samples.

Formula: `elite = enemyValid && (monsterRare >= 2 || (parentEnhancementValid && parentEnhancement._isEnhanced)); ranged = enemyValid && enemy.isRanged`

Limits: ["Inferring Elite DR solely from SimpleEnemy.isBoss or base rarity omits the parent enhancement fallback."]

Evidence ID: `1052318539941763923`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## mitigation.points

Confidence: Native-code verified. Current-build-compatible: True.

Nonnegative points convert to a reduction rate with diminishing returns and no finite 100% cap in this helper.

Formula: `rate = max(0,p)/(100+max(0,p))`

Evidence ID: `1014637937629159719`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## mitigation.runtime-ranged-flag

Confidence: Native-code verified. Current-build-compatible: True.

ApplyIfCastleTarget obtains the elite-category predicate from MonsterRareUtility.IsEliteOrBossForDamage at0x5a2230, then reads SimpleEnemy.isRanged at0x340 for a valid attacker. If elite predicate is true it selects the boss pool regardless of isRanged. No projectile visual or per-hit range inference appears in this selection path.

Evidence ID: `263226126479227578`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## poison.oversubscribed-native-partition

Confidence: Supported but incomplete. Current-build-compatible: True.

In 38 ticks with otherwise verified source evidence, native-derived component plus preserved game hero credits exceeded measured HP loss; assigning the whole mechanic component would violate damage conservation.

Limits: ["Dropping or scaling a component to fit selects a reconciliation policy not supplied by the native events."]

Evidence ID: `505793239904924131`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## poison.raw-group-equality

Confidence: Unknown or contradictory. Current-build-compatible: True.

The binary32 sum of grouped contributions must exactly equal the native raw-damage denominator.

Evidence ID: `1017044766532180260`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## poison.remaining-unknown-partition

Confidence: Supported but incomplete. Current-build-compatible: True.

The prior 22.75M residual was 29 unclassified partially credited poison hits plus 13.203125 units of classified-hit remainders. A fresh clean window separates numeric excess from incomplete provenance.

Limits: ["Different windows cannot be treated as an exact decomposition of the same historical damage total."]

Evidence ID: `457489731351674259`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## poison.rounding-residual-owner

Confidence: Unknown or contradictory. Current-build-compatible: True.

The native evidence does not specify which source should absorb the component rounding difference.

Limits: ["A known source does not certify an exact amount after components exceed total HP loss.", "No hero or mechanic credit was changed in this investigation."]

Evidence ID: `818896416005126635`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## restore.actual-vs-requested

Confidence: Native-code verified. Current-build-compatible: True.

Castle recovery code distinguishes requested amounts from the resulting resource delta; capped resources cannot be counted as full requested recovery.

Limits: ["Historical captures did not emit recovery; no historical sustain estimate can validate these triggers."]

Evidence ID: `260016490380627523`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## restore.basic-mana

Confidence: Supported but incomplete. Current-build-compatible: True.

The normal-attack damage path collects per-equipment recovery pieces, heals flat HP and restores flat MP plus a conditional max-MP percentage. Complete invocation frequency for AoE and copied hits is not yet verified.

Formula: `pieceMp = mpFlat + (conditionalPercentEnabled ? castle.maxMP*mpPercentPoints/100 : 0)`

Evidence ID: `786851203681445075`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## restore.crit-event

Confidence: Supported but incomplete. Current-build-compatible: True.

The previously unresolved guard at0x53de40 reads SummonTreasureDamageRuntime.IsSummonSource, so the enemy critical-restore path excludes summons and requires normal-attack context plus positive damage and the critical flag. The helper also checks resolver enablement, allowed restore context, current attack state, shared latch and living Castle. Complete carrier/copy edge coverage remains inferred.

Limits: ["The unnamed native callee is now resolved; full carrier/copy eligibility still needs isolated tests."]

Evidence ID: `109917746233986564`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## restore.crit-formula-latch

Confidence: Native-code verified. Current-build-compatible: True.

Critical heal scans equipment slots 1..3 and each item main/sub rolls. Amount is flat plus a fraction of Castle max HP. A shared attack-context latch is set before scanning, preventing repeated healing within that context.

Formula: `requestedHealPerItem = flat + max(0,castle.maxHP)*percentPoints/100; permille rolls convert to percentPoints by /10`

Limits: ["A critical-hit description alone does not establish skill, DoT or summon eligibility."]

Evidence ID: `1119468140647517747`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## restore.live-terminal-events

Confidence: Native-code verified. Current-build-compatible: True.

The terminal Heal and four-argument RestoreMP overloads now emit actual resource deltas to the meter, including observed zero. Unit sources use the native u: + CachedHeroId ActorKey; system regen stays separate. Nested same-resource deltas are subtracted.

Formula: `actualRecovery=max(0,after-before)-nestedSameResourceRecovery`

Evidence ID: `262849280476111108`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## restore.passive-mana

Confidence: Native-code verified. Current-build-compatible: True.

Passive mana regeneration adds a base 1 MP/s, the speed term and a clamped maximum-mana term. It does not multiply the whole result by speed.

Formula: `max(0, 1 + speedBonusPercent/100 + max(0,maximumMana)*clamp(maximumManaPercent,0,10)/100)`

Evidence ID: `171861461636982194`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## restore.shared-volley-state

Confidence: Native-code verified. Current-build-compatible: True.

BeginWeaponAttack creates a new AttackState. When sameVolley is true, it copies forceCrit and damageMultiplier and shares the previous EquipmentRestoreState object, containing criticalHealApplied and percentManaApplied.

Formula: `sameVolley => newAttack.equipmentRestore = previousAttack.equipmentRestore`

Evidence ID: `122335418752583677`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## retrigger.rapidfire-fired

Confidence: Native-code verified. Current-build-compatible: True.

Rapid Fire coroutine sets s_inRapidFire around the extra shot and calls the normal-attack-fired dispatcher before FireWeaponRapidFireShot. TryProcRapidFire immediately returns when s_inRapidFire is set. Other fired-dispatch effects therefore require individual checks; Rapid Fire cannot recursively start itself through that guarded call.

Formula: `extraShot: set s_inRapidFire; TryOnNormalAttackFired(...); FireWeaponRapidFireShot(...); finally restore state`

Evidence ID: `578151906009542366`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## rift.execute-id-conflict

Confidence: Unknown or contradictory. Current-build-compatible: True.

GetExecutionBossMaxHpRatio reads group20000409 and otherwise falls back to0.01, while the visible execution item is group20000422 with a different parameter. The name alone cannot establish this helper governs that item.

Limits: ["Group20000409 is absent from extracted OtherSkillConfig; do not silently substitute group20000422."]

Evidence ID: `548163034492773271`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## rift.nonlethal-diamonds

Confidence: Unknown or contradictory. Current-build-compatible: True.

No non-lethal diamond award rule has been verified. The discovered Otherverse victory diamond paths are victory-specific and do not prove reward-on-hit. Photosynthesis skill201302 is a separate candidate. Rift naming must be matched to an actual mode ID before applying Otherverse rules.

Evidence ID: `834264253186183182`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## rift.resistance-clamp

Confidence: Native-code verified. Current-build-compatible: True.

GetEffectiveElementResist01 clamps the final result to [0,1] when _hasOtherverseFinalResistance is set. Outside that branch it applies only a lower clamp.

Formula: `hasOtherverseFinalResistance ? clamp(resolvedResist,0,1) : max(0,resolvedResist)`

Limits: ["This does not establish how each semicolon-separated BossAttri field maps to runtime resistance."]

Evidence ID: `889149652609504692`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## spending.exclusions

Confidence: Unknown or contradictory. Current-build-compatible: True.

Positive-only terminal acceptance excludes negative requests statically, but purchases/refunds/save-load/initialization source exclusions and cross-path duplication require controlled live scenarios before publication.

Evidence ID: `1022609126225363528`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.burn-base

Confidence: Native-code verified. Current-build-compatible: True.

Managed Burn tick base uses target maxHP floored at1 times0.002 before per-stack/source bonuses, rather than directly trusting the table coefficient.

Formula: `basePerStack = max(1,target.maxHP)*0.002`

Evidence ID: `748770401934313677`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.cap.100003

Confidence: Native-code verified. Current-build-compatible: True.

Managed status cap uses hard-coded base and default-table baselines; the raw table maximum is not the effective cap.

Formula: `effectiveMax = codeBase + dynamicBonus + max(0,baseMaxFromConfig-dynamicBonus-defaultTableBaseline)`

Limits: ["Native default-table baseline for 100003 is 10; serialized MaxStacks is 10; hard-coded base is 10. Dynamic bonus provider at 0xa05f20 is not fully resolved."]

Evidence ID: `17758061200776222`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.cap.100006

Confidence: Native-code verified. Current-build-compatible: True.

Managed status cap uses hard-coded base and default-table baselines; the raw table maximum is not the effective cap.

Formula: `effectiveMax = codeBase + dynamicBonus + max(0,baseMaxFromConfig-dynamicBonus-defaultTableBaseline)`

Limits: ["Native default-table baseline for 100006 is 15; serialized MaxStacks is 10; hard-coded base is 10. Dynamic bonus provider at 0xa05f20 is not fully resolved."]

Evidence ID: `273219084548062935`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.cap.100007

Confidence: Native-code verified. Current-build-compatible: True.

Managed status cap uses hard-coded base and default-table baselines; the raw table maximum is not the effective cap.

Formula: `effectiveMax = codeBase + dynamicBonus + max(0,baseMaxFromConfig-dynamicBonus-defaultTableBaseline)`

Limits: ["Native default-table baseline for 100007 is 20; serialized MaxStacks is 20; hard-coded base is 15. Dynamic bonus provider at 0xa05f20 is not fully resolved."]

Evidence ID: `45510799114494611`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.cap.100008

Confidence: Native-code verified. Current-build-compatible: True.

Managed status cap uses hard-coded base and default-table baselines; the raw table maximum is not the effective cap.

Formula: `effectiveMax = codeBase + dynamicBonus + max(0,baseMaxFromConfig-dynamicBonus-defaultTableBaseline)`

Limits: ["Native default-table baseline for 100008 is 9999; serialized MaxStacks is 9999; hard-coded base is 15. Dynamic bonus provider at 0xa05f20 is not fully resolved."]

Evidence ID: `1050821064501729018`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.interactions.100005

Confidence: Unknown or contradictory. Current-build-compatible: True.

寒冷: table duration=5, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.

Evidence ID: `1101891801395269794`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.interactions.100011

Confidence: Unknown or contradictory. Current-build-compatible: True.

冰冻: table duration=5, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.

Evidence ID: `814718401666843922`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.interactions.100013

Confidence: Unknown or contradictory. Current-build-compatible: True.

麻痹: table duration=2, maxStacks=1. Runtime refresh, immunity, early break and cross-status interactions are not established by this configuration.

Evidence ID: `437733810756771726`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.paralysis-vulnerability

Confidence: Native-code verified. Current-build-compatible: True.

Positive incoming damage is multiplied by1.3 while the target has buff100013. This runtime multiplier is fixed in the inspected helper.

Formula: `hasParalysis ? damage*1.3 : damage`

Evidence ID: `1146409572853291483`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.poison-base

Confidence: Native-code verified. Current-build-compatible: True.

Before source bonuses and with talent148 absent, Poison uses missing HP capped at half maximum HP, multiplied by0.005. Talent148 replaces this term and talent178 can add another component.

Formula: `basePerStack = min(max(0,max(1,maxHP)-max(0,currentHP)),0.5*max(1,maxHP))*0.005`

Evidence ID: `176247080659185095`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.poison-damage

Confidence: Unknown or contradictory. Current-build-compatible: True.

Poison uses ComputePoisonStackDamage and source-specific bonuses; detonation has an explicit doubleBeyondBaseCap input. Exact stack-source snapshot, detonation retention and true conversion require branch verification.

Evidence ID: `287457139075761172`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.rend-base

Confidence: Native-code verified. Current-build-compatible: True.

Managed Rend tick base uses target currentHP at field offset0x378, then applies source bonuses and a further multiplier. It is not the Burn max-HP base.

Formula: `basePerStack = max(0,target.currentHP)*0.002`

Evidence ID: `792409358113976537`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## status.rend-vulnerability

Confidence: Native-code verified. Current-build-compatible: True.

A positive incoming hit on a target with Rend is multiplied by1.3 plus the full-stack bonus ratio. At full stacks that bonus helper returns effective cap*0.01.

Formula: `hasRend ? damage*(1.3+fullStackBonusRatio) : damage`

Evidence ID: `338169414248331789`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## summon.archangel

Confidence: Native-code verified. Current-build-compatible: True.

Archangel summon multiplier iterates active flag states, checks flag validity, expiration and horizontal distance, sums eligible flag damage bonuses, then returns 1 plus nonnegative summed percentage.

Formula: `1+max(0,sum(eligibleFlagBonusPercent))/100`

Evidence ID: `930096889872842009`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## summon.count-lifetime

Confidence: Supported but incomplete. Current-build-compatible: True.

Global summon-count helper sums contributions. Lifetime can come from skill-specific parsing and gear, not just SummonerConfig.AliveTime. Effective simultaneous count/replacement rules and level-source choice remain unresolved.

Evidence ID: `837897892360816720`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## summon.crit

Confidence: Native-code verified. Current-build-compatible: True.

Summon critical helper clamps crit multiplier at 1 and multiplies a separate execute-bonus term.

Formula: `max(0,damage)*max(1,criticalMultiplier)*max(0,1+executeBonusPoints/100)`

Evidence ID: `802663798326706088`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## summon.growth

Confidence: Native-code verified. Current-build-compatible: True.

Summon base HP/attack grow linearly from clamped base/increase values and max(1,level)-1; these are base calculations before other bonuses.

Formula: `HP=max(1,max(0,baseHp)+max(0,increaseHp)*(max(1,level)-1)); ATK=max(0,max(0,baseATK)+max(0,increaseATK)*(max(1,level)-1))`

Evidence ID: `641742825525422501`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## summon.owner

Confidence: Supported but incomplete. Current-build-compatible: True.

Summon paths take an explicit HeroUnit owner and establish a summon source scope. Root DPS ownership should follow those arguments, not infer from summon ID. Lethal ownership and reward ownership remain distinct.

Evidence ID: `1008520805690075758`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## summon.timer

Confidence: Native-code verified. Current-build-compatible: True.

Summon timer progress scales delta with a speed multiplier floored at 0.01. This differs from the hero interval floor.

Formula: `max(0,deltaSeconds)*max(0.01,1+attackSpeedPoints/100)`

Evidence ID: `222894281242969443`. Query `mechanic_evidence` for source hashes, native methods and exact locators.

## transaction.identity

Confidence: Supported but incomplete. Current-build-compatible: True.

Use one occurrence ID for each successful terminal invocation/write, scoped by recording session, thread and sequence. No native durable transaction ID has been established. Drop lifetimes and wrapper identities are not equivalent to terminal transaction IDs.

Evidence ID: `61889359990673127`. Query `mechanic_evidence` for source hashes, native methods and exact locators.
