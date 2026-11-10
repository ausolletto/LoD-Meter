# Terminal reward investigation: PR #6 follow-up

**Result:** native income capture stays disabled. Cloud static analysis finds a
shared resource-operation candidate and narrows the caller/amount evidence, but
cannot establish a terminal committed award for any resource from the retained
files. No production collector, meter, UI, save or targeting code changes in this
follow-up. The optional Windows tool below only snapshots metadata/disassembly;
it is not a collector and emits no reward events.

## Reproducible evidence, including the missing coverage

Inputs are pinned to research commit
`bc353ab5900b3c27728287ebe995c67195df009c`. Source SHA-256 values, exact caller RVAs,
metadata matches and body availability are recorded in
`research/reward-terminal-analysis.json`. Selected instructions and constant
strings are retained in `research/reward-terminal-excerpts.json`; they are static
research excerpts, not gameplay recordings.

From this repository root, regenerate the inventory without reading game files:

```sh
# Only needed if that historical commit is absent from a shallow checkout:
git fetch origin integration/lod-meter-research-2026-11-10
node research/analyze-reward-terminals.mjs bc353ab5900b3c27728287ebe995c67195df009c
```

The archived discovery scripts select class names by a combat-oriented regex
(`Castle|...|HeroStat|...|Reward|...|Diamond|...|Otherverse|...`), rather than scanning
all classes into their exported catalogs. The archived disassemblies also select
specific methods. Consequently:

| Target | Metadata in retained catalog | Native body in retained dumps | What is actually available |
| --- | --- | --- | --- |
| `0x7297e0` | Missing | Missing | Three unique call sites, two with key `"1"`, one with key `"2"`. |
| `0x729e60` | Missing | Missing | One tail-jump after the diamond result/visual-notification path. |
| `SimpleEnemy.GrantGoldRewards`, `0x57c4c0` | Instance shape not proven by this catalog; no parameters, void return | Missing | Helper signature, not a mutation sink or actual amount. |
| `SimpleEnemy.GrantExpRewards`, `0x57c100` | No parameters, void return | Missing | Helper signature; neither the EXP pool nor amount type is established. |

“Missing” is scoped to these retained inputs. It does **not** mean the game lacks
that function or that a nearby RVA has the desired semantics. No raw game binary
or global-metadata.dat is present in the cloud workspace for new disassembly.
The collector-build hashes remain those in `research/reward-evidence.json`.

## Diamond candidate: requests, result gate and post-operation work

The following caller facts are established by the archived instructions:

1. `OnVictoryDiamondArrived(CoinDrop)` at `0x5f1160` sets EDX to `1`, then tail-jumps
   to `GrantVictoryDiamondNow(Int32 count)` at `0x5eee80`. These are two layers of
   one path, not two awards.
2. The grant wrapper tests requested count > 0 and a manager-like lookup for null.
   At `0x5eeee2`, RDX loads a managed string recorded as **`"2"`** from global slot
   `0x4156390`. At `0x5eeef5`, R8D receives the requested count; other argument slots
   are cleared. It calls `0x7297e0` at `0x5eef00`.
3. The caller saves **EAX**, tests it as a signed positive 32-bit result at
   `0x5eef07`, and returns early for <= 0. The positive result, not the original
   input count, reaches `DiamondGainVisualUtil.NotifyBatchGranted(Int32)` at
   `0x5eef3e`. A positive result is therefore a **candidate accepted-count signal**,
   not proof of a terminal financial commit or of the callee's managed return type.
4. The wrapper then obtains the manager-like object again, loads the same `"2"`
   key into RDX at `0x5eef54`, clears R8D, and tail-jumps to `0x729e60` at
   `0x5eef66`. No separate amount argument is established on that path. Its purpose
   could include notification, persistence or another state operation; the body
   must decide. Calling it a second grant, a flush or a save would be guessing.

This supports prioritizing `0x7297e0` for **all-resource** mutation research. It
cannot yet justify emitting either the request or the positive result as income.
Resolve its owner, full ABI, return semantics, internal store/commit, rejection,
clamping, callbacks and persistence ordering first. Inspect `0x729e60` independently
so a notification/flush is not accidentally counted again or mistaken for the
actual commit.

## Gold: a second key and an Int32 request path

`HeroStatSystem.ApplyNormalAttackDamageFromProjectile` (`0x540560`) calls
`0x7297e0` at **`0x541db8`** and **`0x542531`**, with a recorded managed string
**`"1"`** in RDX (global slot `0x41498c0`) in both cases. This is a different key
from the victory diamond path. The first branch also:

- Reads `[this + 0x11c]`; metadata identifies offset 284 as
  `onKillGoldPctPoints : Single`. The method prologue stores `this` at the slot
  subsequently addressed as `[rsp + 0x420]` (seven pushes plus 0x3e0 stack bytes).
- Calls `SimpleEnemy.GetGoldRewardPreview()` (`0x57a480`), whose catalog return is
  **Int64**, scales it using the percentage in floating point, converts to integer
  and clamps the request at **`0x7fffffff`** before passing it in **R8D**.
- First calls a Boolean-result helper at `0x6969d0`; a true AL bypasses this direct
  `0x7297e0` fallback. The retained metadata does not identify that helper. It must
  be resolved to understand the alternative/delayed path rather than assuming all
  Gold arrives through the synchronous fallback.
- Does not consume the `0x7297e0` return at that attack call site. The second attack
  call also supplies an R8D-sized request and discards the result.

The combination strongly ties the first key-`"1"` branch to Gold calculation,
but the key mapping and terminal storage type still need direct verification.
**Int64 preview**, **Int32 request in this fallback** and **committed balance type**
are three different claims. Do not extrapolate an Int32 limit to all Gold awards
or count the preview. `GrantGoldRewards()` itself is not disassembled here, so
its normal-kill/deferred path and final accepted amount are still unresolved.

## EXP: what is and is not known

`GrantExpRewards()` has no amount parameter and returns void. The retained native
selection does not include its body; no terminal EXP method or accepted-amount
type can be identified honestly. It is not safe to infer Single/Int32/Int64 from
Gold, localization, the UI or the meter's Number field. Required next steps are
its call graph and the callee metadata, then locating the account-level commit.
Hero EXP distribution, account EXP, leveling bookkeeping and UI notifications must
be distinguished before choosing which one represents earned EXP. Neither an EXP
preview nor repeating the account grant once per hero is acceptable.

## Rift: separate context is unresolved, not evidence of a separate sink

Otherverse victory spawn/arrival/grant paths are present, but they do not prove
living-boss Rift generation. The two normal-attack `0x7297e0` calls carry key `"1"`,
not key `"2"`; they are **not** evidence of a non-lethal diamond path. No direct
Photosynthesis `201302`/`0x31256` instruction match was found in the selected native
functions, which is a coverage limitation, not proof that no such path exists.

A distinct upstream trigger may still share the same all-resource commit sink.
Conversely, a different sink may exist. HR09's mode-ID and Photosynthesis question
remains open. Resolve a full unfiltered resource-operation owner and trace its
key-`"2"` callers during controlled non-victory Rift gameplay. Record mode/boss ID,
victory state, drop lifetime, source/reason and amount. Do not label an award Rift
because its timing overlaps a boss encounter or because a preset is named Rift.

## Minimal read-only telemetry and emission rule

| Signal | Minimum fields | Accounting use |
| --- | --- | --- |
| Proven terminal commit | recording `sessionId`, unique event `id`, stable per-resource `awardId`, monotonic **commit** `t`, resource, actual accepted `amount`, `actual:true` | One award event only after success. If only a requested amount/status is exposed, resource capture remains unavailable. |
| Source provenance, when proven | rewardSource, sourceVerified, sourceBasis; optional explicit encounter ID and stable delayed drop/parent transaction identity | Categorize combat/Rift/Treasure/other; otherwise unknown. Never infer source from kill ownership or the current encounter alone. |
| Coverage | `capability` reward_gold/reward_diamonds/reward_exp, available true/false | Supported zero vs unavailable. Enable only the validated channel. |
| Capture endpoint | existing capture heartbeat with monotonic t | Window decay while no award occurs; never stamp batched income at visual/flush time. |
| Verified pause transition | ordered pause event and paused boolean | Exclude only measured pause intervals; no gap inference. |
| Loss / detach / new recording | existing loss count and session manifest/new session ID | Incomplete observations, no guaranteed projections, fresh session on restart. |

Requested count, return value, thread/call depth and before/after values belong in
**separate diagnostic traces** until semantics are proven; they are not reward
events. Reading an inventory delta is not an income algorithm. Runtime balances
can reconcile a controlled experiment but must not emit grants. Requested amounts,
spending, failed transactions, inventory load, visual suppression, previews and
post-grant notification/persistence callbacks are excluded.

A chosen terminal sink emits once. Wrappers and delayed arrivals supply context
only; they do not emit again. A shared award ID cannot repair counting the wrong
layer first. Validate nested calls and resource-specific partitioning first.
Int64 input/accepted values must be read losslessly; reject out-of-range conversion
rather than rounding into the existing Number schema. Do not change PR #6's
historical event interpretation to accommodate unknown native semantics.

## Optional Windows metadata-only inspection (not executed in cloud)

An opt-in snapshot tool is provided **outside production capture/package loading**:

```powershell
.\runtime\node.exe .\research\inspect-reward-commits.mjs --inspect `
  'E:\SteamLibrary\steamapps\common\Legend of Defenders' `
  'C:\Users\YOURNAME\Documents\LoD-Reward-Inspection-NEW'
```

Run from a source checkout with the existing Windows Frida dependency installed;
use `node` instead if bundled Node is not present. The portable ZIP does not ship
research tools, so copy neither script into the game nor assume it is in a release.
Choose a **new output directory outside the game installation**. The explicit
`--inspect` flag, Windows x64 platform, both build hashes, matching research/current
catalog hashes, and the loaded module path are checked. It never writes game data.

`research/reward-inspection-agent.js` enumerates **all** runtime classes/methods
rather than the old combat regex, maps exact target RVAs to every metadata alias,
records static flags/parameter/return types, and reads bounded disassembly for the
four target functions plus reward context roots, matching deferred-reward/Otherverse
coroutine MoveNext methods, and a limited direct-callee layer.
It records owner field **descriptors**, not balances or save values. It installs
zero hooks, emits zero reward events, never invokes a gameplay method, and detaches
in a finally block. Its NativeFunction calls are IL2CPP metadata APIs only; scratch
iterator/count buffers do not write game fields.

This tool has syntax and hash-guard tests, **not a live Windows execution claim**.
Disassembly stops at budgets, next known method boundaries or padding; cold blocks
or unknown native helpers may be missing. It marks completeness unverified.
Metadata aliases remain ambiguous. The recorded module path is local/private data;
review diagnostics before sharing. Snapshotting may briefly affect performance;
run it in a controlled test session, not an active production farming run.

## Implementation gates and division of work

1. **Cloud complete:** pin/hash the archived inputs; inventory caller edges;
   preserve key strings and Gold request width evidence; identify the catalog/dump
   coverage gap; test the offline analyzer and pre-attach hash guards; leave PR #6
   functionality and hooks unchanged.
2. **Controlled Windows inspection:** run the snapshot above on a matching build.
   Obtain actual owners/signatures/bodies of `0x7297e0`, `0x729e60`, Gold and EXP
   helpers plus their immediate callees and the `0x6969d0` alternate path. Resolve
   key-ID and field storage types; inspect write and exception/rollback paths.
3. **Cloud with returned evidence:** verify instruction/metadata consistency and
   identify a candidate per-resource commit point. Design optional interceptors
   behind strict signature/byte/build checks; keep all channels disabled by default.
4. **Controlled Windows gameplay:** on a disposable profile, reconcile successful,
   capped, rejected and nested grants; spend/load/preview/visual controls; delayed
   drops; EXP pool distribution; Rift alive-vs-victory/Photosynthesis conditions;
   mode/source attribution; pauses and restart. No automatic reward calls, save
   edits, gameplay patches or targeting changes are permitted.
5. **Enable only after proof:** add a read-only optional commit adapter, retain
   unknown source where needed, record validated capabilities, and confirm live
   output equals replay of those exact raw events. A resource may become available
   independently; unverified resources stay disabled. There is no “force enable”
   path. The metadata-only script by itself never satisfies this gate.
