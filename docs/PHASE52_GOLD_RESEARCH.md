# Phase 5.2: isolated Gold research

This extension is opt-in through `research/phase52/observe.mjs` or
`Run-Phase52.ps1`. Neither the normal collector nor the WinForms capture button
enables it. No production reward/expense hooks are enabled. It preserves the
Phase 5.1 crit adapter, Phase 4 lifecycle, durable raw/wire journals, storage
budgets, shared observer lease, cleanup-history quarantine and PR #14 independent
post-unload native restoration checks. Preparation and self-test never attach.

## Baseline and coverage

PR #14 session `9e7c1c7b-fb50-4799-ad96-a1c2528d6a21` has 72,330 events,
zero delivery loss, confirmed cleanup and matching raw/journal/wire replay.
Observed accepted Gold was exactly 340195376098: kill 207224181440,
Basic Attack 174494388, deferred/source-unknown 132796700270.
These are observed terminal samples, not complete income or generation rates.
The private capture is never committed or included in the package.

**No Gold source currently has complete live coverage.**

| Source | Implementation/evidence | Still unavailable |
|---|---|---|
| Kill and BA direct awards | Existing live-validated terminal routes preserved | All-route completeness; reward ownership |
| Mining/residence | New outer-clamp + successful setter contract | First approved live validation; activity/resource mapping |
| Tower unified cycle | New inlined setter contract; signed Int32 amount | First approved live validation; other tower paths |
| Cow | Provisional credit, actual reversal, ledger link, finalization | First live validation; partial/carry-in run completeness |
| BA hero/equipment | Synchronous stat/resolver/slot/piece/award join | First live validation; per-item accepted allocation |
| Deferred Gold | Existing accepted flush; raw pending evidence retained | Source composition, generation time, carry-in allocation |

Mining/residence and tower are reported by exact native path in the research
ledger. General UI categories remain unknown until mode mapping is verified.
The previous +1354688882 balance-continuity gap remains diagnostic only; no
synthetic award, source attribution or balance-difference income is created.

## Accepted-write and provenance contracts

`research/phase52/native-contract.json` is the machine-readable authority:
21 managed signatures (10 existing plus 11 new), 4 scoped raw callback targets,
318 byte ranges, and field offsets/types. All managed signatures, staticness,
RVAs, fields and guards are checked before **any** hook is installed. Raw targets
are pinned by disk-hashed code and caller guards, not guessed IL2CPP methods.
After unload, all 339 method-prefix/guard ranges must match. A mismatch or
unconfirmed cleanup blocks same-process reattachment through the existing
durable capture-history safeguard. Do not bypass it.

Hashes:

- GameAssembly.dll: `0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069`
- global-metadata.dat: `730594cd90eebb6d3aefbadcf57b72a995851db74ddd340a0efce9717d64b38d`

New managed observational targets (Windows x64 ABI):

| RVA | Method | Expected signature |
|---|---|---|
| 0x672860 | AutoGainManager.AddToWarehouse | static Int64(String, Int64) |
| 0x71a130 | TowerAutoGoldRunner.GrantOnUnifiedCycle | instance Boolean() |
| 0x67bbe0 | DemoDiamondLimit.AllowedGain | static Int64(String, Int64, Int64) |
| 0x540560 | HeroStatSystem.ApplyNormalAttackDamageFromProjectile | instance Void(Projectile2D, IDamageable, Single, HeroUnit) |
| 0x5319b0 | HeroEquipStatResolver.CollectOnHitRestorePieces | instance List<HeroEquipStatResolver.OnHitRestorePiece>() |
| 0x9abcb0 | WeaponSkillSimpleStatRuntime.TryGetEquippedAtSlot | static Boolean(HeroUnit, Int32, EquipmentInstanceData&) |
| 0x5f2130 | WaveSpawner.RecordCowStageIncome | instance Int32(String, Int32) |
| 0x5fbf80 | CowStageData.TryBeginRewardRun | instance Boolean() |
| 0x5fc080 | CowStageData.TryRecordCredited | instance Boolean(String, Int64) |
| 0x5fbe50 | CowStageData.CommitRewardRun | instance Void() |
| 0x5fc170 | CowStageData.TryRollbackCreditedRewards | instance Boolean(WarehouseData) |

Raw shared targets are dictionary setter `0x1d63090`, remover `0x1d1d8b0`,
getter `0x1d62ee0`, and restore-piece List.Add `0x4430`. Their arguments are read
only at pinned return sites within an active synchronous research frame. No
global dictionary accounting is performed. Shared target callback overhead is
a live-validation risk; event limits do not bound the number of ignored calls.

Mining requires outer clamp return `0x6729a5`, successful setter return
`0x6729cd`, item ID `1`, exact current/requested/accepted/after values and
`after = current + accepted`. Tower uses returns `0x71a2ed` and `0x71a315` and
the actual signed Int32 narrowing before the Int64 warehouse addition.
Preview clamps, UI notifications, delegate calls and outer Boolean results
never count as awards. Setter success is observed through its own onLeave,
not arrival at a shared instruction following a possible skipped call.

Cow nested stackable rewards are excluded from ordinary finalized rewards and
recorded as provisional writes. Successful TryRecordCredited links one operation
to one observed run. A missing begin marks carry-in unknown. Immediate reversals
require the actual warehouse setter/remover return (`0x5f23fb` / `0x5f2435`).
Run reversals use the scoped current-value getter and successful setter/remover
(`0x5fc46f` / `0x5fc47d`). Finalization changes state only; it creates no award.
Mixed carry-in reversals are not allocated to heroes. A false rollback result
after any observed write is fatal/incomplete. Open scopes at stop are losses.

BA provenance requires the same HeroStatSystem `_hu` and `_equipResolver`,
resolver `_hu`, collection caller `0x5421c5`, slot lookup caller `0x531af4`,
successful piece insertion caller `0x531c99`, and the existing wrapper/terminal
chain ending at `0x542536`. Hero identity is rechecked at award observation.
Only positive native flat-Gold pieces are contributors; these floats describe
modifiers, not accepted money. Session/attack-scoped equipment instance IDs
identify objects during that invocation, not durable equipment inventory IDs.
Trigger hero, equipment contributor, reward owner and shared account recipient
are separate fields. Reward owner and per-equipment accepted shares stay null.
The separate kill wrapper `0x541dbd` can retain a proven trigger hero; kill credit
alone never supplies reward ownership. Unsupported/nested ambiguity stays unknown.

## Ledger and replay

Phase 5.2 raw observations are retained in `nativeEvidence52`. Validated ledger
actions are journaled as capability sidecars with metric `phase52_gold_ledger`:
credit, cow_begin, cow_link, operation_end, rollback, cow_end. Native amounts are
validated decimal Int64; cumulative sums use arbitrary precision BigInt. IDs are
session-scoped and conflicting duplicates poison the adapter. Replay reconstructs
the same ledger from complete records; no implicit finalization at session end.

`grossObservedExact` counts actual observed positive writes, including provisional
Cow credits; `rollbackObservedExact` counts actual observed reversals;
`netObservedChangeExact` subtracts them. `finalizedObservedExact` and
`provisionalObservedExact` remain distinct. These names do not claim complete
account profit, generation-time income or comprehensive spending coverage.
An interrupted wire/journal is incomplete and must be recovered to a new file.
The standard damage/crit/Rift replay is unchanged; no automatic Diamond cost.

Deferred `CoinDrop.GrantAndRecycle` clamp samples describe pending accumulation,
not account currency. Flush acceptance remains an account commit. Neither the
pending clamp sum nor temporal proximity establishes composition of a flush:
pre-session pools, global transforms and repeated callbacks can invalidate that
join. The original wire preserves both for further read-only research.

Analyze a NEW Phase 5.2 capture with the bundled Phase 5.1 analyzer (it selects
the adapter from the wire manifest and adds `researchGold`). Provide a fresh
report filename; it refuses overwriting existing reports.

## Bounded test procedure — approval required before Attach

Use an extracted research package on G:. Capture must be stopped. Do not stop
another capture automatically. Prepare verifies the running PID/module, both
disk hashes, prior cleanup history, known observer conflicts, lease/reserved
port 39617, ephemeral viewer port and storage volumes. The actual attachment
repeats identity/hash checks and validates memory ABI/bytes before installation.
Preparation cannot prove in-memory byte signatures without attachment.

From PowerShell, set process-local TEMP/TMP/TMPDIR to a dedicated G: scratch
directory. Use `powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File`
if the interactive shell blocks scripts; this affects only that process.
The launcher sets G: temp for its own child and restores its prior environment.

```powershell
$sid = [guid]::NewGuid().ToString()
$package = 'G:\LoD-Meter\Workspace\phase51-research-20261110\dist\LoD-Meter-phase52-gold-win-x64-20261110'
$output = 'G:\LoD-Meter\Recordings\Current\phase52-' + $sid
$temp = 'G:\LoD-Meter\Temp\phase52-' + $sid
& "$package\Run-Phase52.ps1" -Mode Prepare `
  -GameRoot 'E:\SteamLibrary\steamapps\common\Legend of Defenders' `
  -OutputDirectory $output -TempDirectory $temp -Session $sid `
  -MinFreeMiB 2048 -MaxSessionMiB 512 -MaxTempMiB 128
# STOP. After separate explicit approval, repeat the same command with -Mode Attach.
```

Limits: 60 seconds, 150000 transformed events, 25000 native evidence records,
10000 host backlog, 2000 adapter batch, depth 64, 512 MiB managed session data,
128 MiB temp, 2 GiB minimum free and 16 MiB cleanup reserve. No auto-retry.
Outputs: fresh capture/journal NDJSON, native wire, manifests and status under
the chosen G: output. Open run state remains provisional across the endpoint.

Expected observations: actual successful mining/residence or tower commits when
those activities occur, accepted rather than requested amounts, synchronous BA
provenance when supported, Cow credit/reversal/finalization only when exercised.
Zero observations of a mode do not prove zero income. Rounded HUD amounts are
not an accounting oracle. Crit and damage must reconcile independently.

Failure conditions: guard/ABI/field mismatch, unexpected caller/width/amount,
conflicting IDs or scopes, missing write proof, incomplete Cow rollback, agent
error, delivery backlog, dropped events, disk threshold/write failure, process
restart/exit, or failed restoration. Preserve all evidence, mark incomplete and
do not retry. Cleanup must stop the agent, unload, verify all ranges, unload the
identity probe, detach only the owned session, close durable files and release
the lease/reserve. Require exit 0, completed status, zero losses, byte-identical
raw/journal, exact wire reconstruction and confirmed cleanup for a passing run.

No new game observation was performed while implementing this phase. Live
validation and any later production promotion require separate explicit approval.
