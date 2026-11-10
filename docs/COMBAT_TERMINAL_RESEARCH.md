# Combat terminal provenance research host

This package extends the existing observational HP and Die callbacks only in an explicitly selected research bundle. The normal production collector, Phase 5.1/5.2 bundles, damage calculation, kill credits, Gold/Rift ledgers and historical event contracts remain unchanged. No new dashboard is added. The existing unknown-kill view can display validated new failure reasons.

## Observations and guards

| Existing callback / research scope | RVA | Signature | First 16 bytes (hex) |
|---|---|---|---|
| SimpleEnemy.ProcessIncomingDamageHit | 0x583950 | instance Single(Single, Boolean isCritical, Boolean, Color, Boolean, Nullable<Vector3>, String) | 48 8b c4 44 88 48 20 44 88 40 18 48 89 48 08 53 |
| SimpleEnemy.Die | 0x573340 | instance Void(Boolean) | 48 89 5c 24 18 55 48 83 ec 40 80 3d 07 e0 de 03 |
| CombatDamagePipeline.Commit | 0xcd60c0 | static Single(PreparedHit&) | 48 8b c4 53 56 57 41 54 41 55 41 56 41 57 48 81 |

The HP and Die callbacks are extended in place; no second interceptor is installed at either address. Commit reuses the existing research interceptor. Unmodified baseline DPS, attribution, proc and recovery callbacks remain present. Gold research scopes are not installed by this host. Contract methods include verification-only legacy methods; the preparation output's `hooks` list describes ABI verification, not additional Gold instrumentation.

All 1,497 previous research byte ranges are retained, with two additional argument/store guards at `0xcd6335` (20 bytes) and `0x5733d6` (34 bytes). There are 15 verified method prefixes, including HP, Die and the read-only identity getters. All **1,514** ranges are compared again through the independent probe after observation-script unload. Exact added byte arrays, signatures and field layouts are in `app/research/combat-coverage/native-contract.json`; the unchanged inherited ranges are in `app/research/phase51/native-contract.json`. The loader verifies a canonical SHA-256 of the inherited contract before composing them, so a changed base guard cannot be silently accepted. No guard is bypassed.

Identity getter prefixes:
- HeroUnit.get_StatOwnerHeroId, 0x527e80: `40 53 48 83 ec 20 80 3d 28 91 e3 03 00 48 8b d9`.
- HeroUnit.get_CachedHeroId, 0x5277b0: `48 8b 81 68 06 00 00 c3 cc cc cc cc cc cc cc cc`.
- CombatSkillDamageDebug.get_CurrentAttacker, 0xce3fd0: `48 81 ec 88 00 00 00 80 3d 16 0c 68 03 00 75 2b`.

Pinned SHA-256:
- GameAssembly.dll: `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`.
- global-metadata.dat: `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`.

The production agent's original SHA-256 is still checked by the bundle builder. Source anchors must occur exactly once. Hashes of the attached process's actual module paths, PID/start identity, field types/offsets, method ABI and in-memory bytes are checked before observation. Disk-only preparation cannot prove current in-memory bytes; those guards run before any observer installation during an approved attachment.

## Evidence rules

`nativeCombat` records the HP callback's `args[2]` low byte (native `isCritical`, checked as 0 or 1), unique session-scoped HP identity, thread, nesting parent, target pointer/lifetime, before/after HP, nested loss, captured owner and independent uncached native pointer/class/ID mapping. The existing exclusive HP-loss amount is verified, never recomputed into an additional damage event.

PreparedHit has a separate scope, parent, target/lifetime, source mapping, critical flag, caller, HP scope list and return/abort state. A PreparedHit link requires one exact immediate HP scope, matching target, lifetime, thread, owner and flag. Nested or different-target evidence is explicitly unlinked. Each independently proven HP terminal can still contribute its own flag; the outer PreparedHit flag is never copied onto nested hits. Conflicting flags on an otherwise exact link fail closed.

Owner conflicts, unproven independent ownership, split allocations and incomplete scopes retain unknown crit coverage. A captured false HP-terminal flag is verified noncritical for that terminal, not proof that a DOT formula cannot inherit critical damage. N/A/non-crittable coverage remains unavailable.

`nativeDeath` records native lethal-pointer presence, class/namespace, HeroUnit mapping outcome, mapping error where present, attacker at Die entry, target lifetime and the exact immediately enclosing HP scope when target/lifetime/thread agree. This is enclosure evidence, not automatic proof of a lethal hit. The existing `ownerId` and `creditConfirmed` are preserved. Null pointers, non-Hero sources, unresolved IDs, conflicting contexts and unmapped class information receive explicit diagnostic reasons. Existing positive credit conflicting with independent mapping fails the research session; it is not silently rewritten. Kill and Gold ownership remain separate.

Duplicates replay deterministically. Conflicting deliveries, scope reuse, clock/lifetime mismatch, invalid booleans, overflow and native read/callback failures cause fatal/incomplete status. Open scopes at stop are marked aborted; buffered accepted HP is retained without invented crits. Safe stop attempts every detach, flush and restoration check. Unconfirmed cleanup blocks reattachment until the existing quarantine requirements are satisfied.

## Before/after projection (not a live result)

| Metric | Existing 46,750-event reference | Prepared research capability |
|---|---|---|
| Verified terminal flags | 5,739 / 16,838 physical HP events (34.08%) | Exact per-HP flags across normal, proc, summon, DOT and unidentified routes when evidence agrees |
| Unknown physical hits | 11,099 | May decrease; no numerical gain is promised before testing |
| Split physical hits | 3 | Remain unknown for per-owner crits |
| Theoretical reference-shape ceiling | 5,739 currently proven | At most 16,835 unsplit HP events (99.98%); ownership, scope or read gaps lower this ceiling |
| Unknown kill owners | 120 | No automatic recoveries; up to 120 mapping/enclosure explanations if those deaths recur |
| N/A classifications | Unavailable | Still unavailable |

Old recordings are not retroactively upgraded. Critical/noncritical ratios and the actual coverage gain cannot be predicted from damage values. Offline fixtures prove mechanics of the adapter, not real-game correctness. The native argument interpretation and callback timing still require the separately approved bounded test.

## Limits and storage

Exactly 60 seconds; 150,000 emitted events; incoming batches at most 2,000; delivery backlog 10,000; 64 nested scopes; 50,000 terminal identities; 100,000 native scope entries. Native wire is capped at 128 MiB and 4 MiB per message. Session writes are capped at 512 MiB, helper temp at 128 MiB, with 16 MiB cleanup reserve. Default minimum free space is 2,048 MiB plus the session budget on each checked volume. Helper temp use is sampled, not an OS quota.

Fresh output and dedicated temp folders must resolve to G:. The launcher changes only its own and its child's TEMP/TMP/TMPDIR and Node cache environment. It checks the system volume's free space because Windows may need it; it does not redirect application output to C: or alter machine-wide settings.

Output names in the chosen fresh folder:
- `capture-SESSION.ndjson` and immutable session manifest.
- `journal-SESSION.ndjson` and manifest.
- `research-wire-SESSION.ndjson`, including the research contract phase and original native messages.
- Existing live status/config, cleanup and storage evidence.

## Proposed test procedure — explicit approval required

1. Run `Run-CombatResearch.ps1 -Mode Prepare` with the proposed session UUID and fresh G: paths. It does not import Frida or attach. Require matching actual running process/module paths, disk hashes, no observer conflicts, available observer port 39617 and ephemeral viewer port, clear cleanup history and sufficient storage.
2. Review the exact command and preparation report. Obtain separate explicit user approval for attachment. Never automatically retry a failed run.
3. Run the same command with `-Mode Attach`. It rechecks preflight, then verifies in-memory identity/ABI/byte guards before enabling research. Keep the normal capture stopped. No game state or return value is modified.
4. After the bounded stop, require completed status, zero lost/undelivered events, `cleanupConfirmed: true` and all original native bytes restored. Fatal, incomplete, aborted scopes or unconfirmed restoration are failures, even if a recording exists.
5. Run the packaged offline validator, writing a NEW report:

```powershell
& '<PACKAGE>\runtime\node.exe' '<PACKAGE>\app\research\combat-coverage\analyze.mjs' '<OUTPUT>' '<SESSION>' '<NEW_REPORT.json>'
```

Require byte-identical raw/journal data, identical replay snapshots and deterministic native-wire reconstruction. Compare damage and kill accounting to the same events with research annotations/crit sidecars omitted; the sum of damage and kill ownership must not change. New flags must refer to unique accepted HP events, never duplicate damage. Inspect known normal hits, nested proc/summon examples, DOT false flags, null/unresolved deaths and scope conflicts separately. Different gameplay cannot be compared by demanding identical totals to the old 60-second recording.

If the game is absent, capture is active, cleanup history is unclear or preflight fails, stop before attachment. A successful offline package test is not approval or proof of live behavior.
Local validation before live approval:
- Node 22: 352/352 application tests, including 31 new terminal/lifecycle tests.
- Diagnostics: 54/54.
- All six recent/recovered captures have entire replay outputs identical to PR #17, with unchanged source hashes.
- Historical 2,600,347-event accounting matches 0.6.1.
- A concurrent local run encountered EADDRINUSE on the cooperative observer-lock port. No observer remained at the read-only recheck; all 352 tests passed on the serialized rerun. No process was stopped to free the port.
- Windows normal/research package self-tests and Node 22/24 CI results are recorded in the stacked pull request.

If the original kill mapper itself throws, the research bundle retains the native death diagnostic as an uncounted capability record, then preserves the existing loss/incomplete behavior. It does not invent a counted death or silently rewrite old kill accounting.

