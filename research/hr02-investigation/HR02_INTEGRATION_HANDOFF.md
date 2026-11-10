# HR02 → integration handoff

**Disposition: partially resolved offline; no production correction is justified.** Prepared native damage remains an input, not independent DPS prediction. Keep unresolved cases `optimizerEligible=false`. The proposed patch is unapplied. No live work is authorized by this handoff; do not instrument while HR01 is active.

## Confirmed rules and observations

- **Native stage order:** `SimpleEnemy.ResolveIncomingDamageAmount` **0x588330** conditionally applies flying-type scaling, then incoming vulnerability → Death Gaze → positive-only minimum → frozen scaling. Flying requires positive damage, `monsterTypeCode` **4/5/6**, and no damage transfer (**0x5883c5–0x5884ff**). The tail is **0x588696–0x5886e0**. `ApplyIncomingDamagePipeline` **0x56e020** is a separate route; do not apply it again after the resolver. [Ledger HR02-02]
- **Minimum damage:** `ClampPositiveDamageToMinOne` **0x4ef640–0x4ef657** preserves zero/negative inputs; only positive inputs are raised to at least one. [HR02-16]
- **Vulnerability composition:** `PassiveSkillDispatcher.ModifyIncomingDamage` **0x8fe590** includes Tear, Paralysis and Missile Mark, but not Death Gaze. Its final helper **0x95f5b0–0x95f5b3** is identity in this build. [HR02-17]
- **Death Gaze:** **0x97adc9–0x97ae06** checks the target against the stored mark and applies `1 + resolved positive percentPoints/100`. Eligibility is conditional. The native fallback `100` is not the recorded runtime value. Config row **78**, group **30000003**, stores **500 / 千分比**; treasure row **3** references that group. Preserve units until the native resolver is verified. [HR02-04]
- **Incomplete terminal model:** `ProcessIncomingDamageHit` **0x583950** also has equipment, weapon-hit, late-crit, Lightning Link, Falcon Eye, buff and cap stages. Their actual execution and inputs are missing. HP subtraction is float32 at **0x5843a2–0x5843bc**. [HR02-03]
- **ABI/context:** recorded PreparedHit offsets agree with native accesses. The normal projectile path deliberately supplies null source/label/element and false normal/equipment fields. Preserve those fields separately from resolved debug context. Nearest hooked scope is not the immediate native caller. [HR02-12–14]

Reproduction retained **12,103 pairs = 9,958 matches + 2,145 failures**, plus **1,865 unpaired damage events**, across all eight groups. All pinned payloads were verified; earlier analyses remain separate. Five proposal tests passed. These are diagnostic validations, not independent DPS validation.

## Unresolved hypotheses — do not promote to mechanics

| Question | Established observation | Status / next discriminator |
|---|---|---|
| Near-double residuals | **1,528** failures occur in **44** enemy lifetimes; none has an uncapped baseline match. **9,806** uncapped matches remain elsewhere. | **Inferred:** target-dependent flying scaling is a priority candidate. Actual target types, flying percentage and Death Gaze state are **Unverified**. Never use the residual-selected cohort as eligibility. |
| Recorded normal/Fire | **429/433** failures; all four matches HP-capped. In all **428 uncapped failures**, the parent HP loss is already visible before its first same-target child. All 433 projectile/prepared amounts agree. | **Inferred:** Fire Mark row **216**, group **20000502**, raw parameter **200 / 千分比**, is a candidate. Its native eligibility, selected row and returned HitEffects field are **Unverified**. |
| Remaining failures/routes | Another **188** failures remain; all **1,865** unpaired events remain separate. | **Unverified:** late crit, Lightning Link (row **44**, group **20000457**), caps, context restoration and non-Commit routes. No ownership assignment is justified. |

**Contradicted:** universal 2× correction; explaining every Fire failure by simply adding frozen scaling—25 Fire failures already include it. No fitted 1.2× correction is permitted either. [HR02-05–11, 19]

## Exact telemetry still needed

Every stage needs **actual input/output float bits, branch taken/skipped, stageInvocationId and hitId**. Observe original calls; do not evaluate gameplay helpers at input 1.

| Location | Required additional fields |
|---|---|
| All entries/exits | `captureSessionId`, `threadId`, monotonic sequence, `commitId/parentCommitId`, unique Process invocation `hitId/parentHitId`, target pointer/instance ID/spawn serial/lifetime, **own native return RVA**, API/route identity; exits including zero damage; dropped-event and stack-error counts; capture-ready barrier. |
| Commit **0xcd60c0** | Unboxed fields: target **+0**, source **+8**, damage **+0x10**, label **+0x18**, element **+0x20**, formula **+0x28..0x57**, flags **+0x58..0x5f**, tint **+0x60..0x6f**. Context before Commit, after scope construction **0xcd62ae**, at Process entry, and after child/parent restoration: attacker/element, direct/normal, equipment-applied, ignore-amplification, transfer, shield-ignore and boss-cap flags, with context origin IDs. |
| Process **0x583950** | RCX target, **XMM1 requested amount**, R8B critical, all remaining signature arguments, entry/exit HP and child identities. |
| Equipment / Fire | Equipment helper **0x8fd7b0**, call **0x583cf9**: gates, source, return. `PrepareWeaponDirectHit` **0x8ffc60**, return site **0x583e06**: returned RAX **24-byte HitEffects**, first float used at **0x583e1f**, actual element, mark/source membership, selected config ID and eligibility. Also `WeaponSkillFireIceRuntime.PrepareHit` **0x98e2c0** arguments/result. |
| Late crit / other prefixes | Crit helper **0x54c990**, call **0x583f63**: incoming/resulting crit, force-crit decisions, actual multiplier or fallback. Lightning Link **0x95ae70**, call **0x583fcf**: element/mark/source/result. Falcon Eye **0x959520**, call **0x584026**: source/target, suppression gate **0x584002**, result. |
| Flying / resolver | Resolver **0x588330** input/output and debug/bypass path; target **+0x330 monsterTypeCode**, `isFlying` separately, transfer flag, actual **0xb4ef00 GetFlyingDamagePercent** return and amount after scaling. |
| Vulnerability / Death Gaze | **0x8fe590** and component **0xa10f70 / 0xa19f10 / 0x8455c0** actual inputs/outputs and relevant buff/context state. Death Gaze **0x97ac30**: equipped result **0x97accf**, enabled gate **0x97acfd**, target instance ID **0x97adb6**, stored mark/comparison **0x97adc9**, actual config-resolver **0x94ee00** return at **0x97adf0**, mark transitions and config version. |
| Clamp / frozen | **0x4ef640** actual XMM0 input/output, including nonpositive cases. Frozen **0x92a9c0**: buff **100011** at time of use, talent **64** eligibility, resolved percent versus fallback, input/output and intervening state changes. |
| Suffix / HP write | Transformations at calls **0x5841fa / 0x584240 / 0x5842f5**; boss clamp **0x8c4ec0**, ratio getter **0xce3f10**, classification/maxHP/ignore flags. At **0x5843a2–0x5843bc**: immediate pre-write HP, XMM1 request, subtraction result, clamped HP, lifetime, inclusive and exact child/exclusive deltas. |
| Unpaired routes | Wrapper **0x58d5d0** and interface-dispatch API identity, actual request and own return RVA, Process hitId without Commit, explicit source/owner provenance. Never fabricate a PreparedHit. |

## Integration gates and artifacts

Require the **exact image/metadata hashes in `input-manifest.json`**, byte-checked sites and validated Windows x64 float ABI. Preserve config hashes/raw units. Metadata's boxed-header adjustment applies to value types, not reference objects. Full scope semantics **0xce8bd0**, config resolver **0x94ee00**, Fire helpers and several suffix bodies remain missing from the reviewed bounded extraction.

Review `proposed-integration.patch` only as a **research diagnostic addition**. Freeze any branch-complete model before held-out validation; retain all groups, failures, unpaired routes and separately reported HP-capped cases. No fitted multipliers, magnitude-based ownership, or promotion of native-input agreement to independent DPS. Integrate only in the integration session's assigned branch/worktree.

Authoritative local companions: **`evidence-ledger.json`** (19 classified claims, exact native/source-line and event references), **`telemetry-contract.json`** (machine-readable signal contract), **`TELEMETRY_AND_VALIDATION.md`** (stopped experiment and acceptance plan), **`validation.json`** (completed offline checks). Raw trace: `research/combat-probe-2026-11-10T00-23-51-476Z.ndjson`; exemplar IDs **1794270232302:582**, **:602**, **:1803**, **:98506** have matching one-based source-line suffixes.

This handoff adds no live authorization and changes no shared files.
