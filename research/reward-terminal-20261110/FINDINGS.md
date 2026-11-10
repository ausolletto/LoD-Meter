# Reward terminal investigation — PR #6 / 0.6.1

Native reward publishing remains **disabled**. This work adds research and validation artifacts only. The installed meter, save and existing captures were not edited.

## Confirmed findings

- `0x7297e0` is `BackpackManager.Add`, a wrapper around `AddInternal` (`0x728880`). `0x729e60` is `BackpackManager.GetCount`, a balance read; it must never emit income.
- Stackable currency commits at `AddStackableItem(String itemId, Int64 addCount) -> Int64`, RVA `0x729710`. It calls `WarehouseData.AllowedGain` (`0x629720`), performs the dictionary setter at `0x7297af`, then returns the accepted Int64 (`0x7297b4`); rejected requests return zero. `AddInternal` also applies `DemoDiamondLimit.AllowedGain` (`0x67bbe0`). Inputs can differ from accepted amounts.
- Gold is item string `"1"`; Diamonds are item string `"2"`. Victory Diamond code consumes the accepted `Add` result, then reads the balance. Neither requested drop count nor the trailing balance is income.
- Immediate enemy Gold reaches `BackpackManager.Add` at `0x57cb0e`, after a signed Int32 request clamp. **Deferred coin Gold is a separate path:** `CoinDrop.GrantAndRecycle` (`0x7c7a20`) adds to a pending accumulator. `CoinGrantUtil.FlushPendingCoinGoldInternal` (`0x7c9e00`) clears it, transforms it at `0x7c9faa -> 0xc8cc20`, clamps via `AllowedGain` at `0x7c9fff`, and writes the Gold dictionary directly at `0x7ca034`. A Backpack-only observer would miss this path. Pending/visual values are not accepted income.
- `GrantExpRewards` (`0x57c100`) calls `AllowedGain` at `0x57c462` then directly writes `CastleData.castleExp` (`Int64`, offset `0x18`) at `0x57c46e`. `CallExpChangedEvent` receives the new **total**, followed by a deferred-save request. This path is castle EXP, not hero EXP; document that meaning in the UI before enabling EXP.

Exact instruction RVAs/bytes are in `native-offline.json`; tokens, metadata offsets and method pointers are in `targeted-symbols.json`. Live ABI/field confirmation is in `live-signatures.json`. Literal annotations explicitly identify reuse of earlier build-matched runtime evidence. Branch targets are normalized to module RVAs, not helper-process addresses.

## Validation performed

Read-only disk analysis reused the existing extraction. The offline decoder allocated nonexecuted bytes in an isolated Node helper; it did not attach to the game. Exact binary and metadata SHA-256 requirements are recorded in `findings.json`. Eight local tests passed, covering instruction-byte identity, terminal paths and synthetic Int64 acceptance/range cases. Synthetic cases do not establish native runtime rejection behavior.

After explicit user permission and confirmation that desktop capture was stopped, a 30-second diagnostic installed six temporary observation points. It observed **793 castle EXP commits, 45 Gold stackable returns and 31 Diamond stackable returns**, with no EXP write mismatches or truncated diagnostic output. No pending-batch Gold setter return was observed. The observer recorded accepted values losslessly as decimal strings; the raw trace and accepted totals stay local and are excluded from the research branch. These observations do not establish a complete earned-income ledger or source attribution.

The diagnostic detached automatically. A subsequent read-only comparison verified **400 original instruction ranges, zero mismatches**. No hooks remain from this diagnostic. No arguments, return values, save files or application captures were changed. Hooks instrument code temporarily; this was observation, not a claim that no instruction bytes changed while attached.

The isolated PR validation copy passed **70/70 tests**. It overlays all 16 PR changed files from head `cec426ab1251384e00cfa39c59e31c0478aacf32` onto the published 0.6.1 source staging copy; it is not a clean Git checkout. The original PR guidance remains applicable: `docs/FARMING_CAPTURE_VALIDATION.md` and `research/reward-evidence.json` at that pinned commit.

## Remaining gates and compatibility

**Unverified:** batched Gold runtime behavior and transformation semantics; full coverage; actual mode IDs; deferred drop ownership; controlled spending/purchase/refund/load/zero/rejection/saturation scenarios; authoritative pause/restart behavior; capture/replay reconciliation. No spending scenario was performed on the user's active profile. Ordinary-combat observation is not controlled proof of these exclusions. Do not infer income from balances.

**Inferred:** a recording-session/thread/sequence identity can identify an observed terminal occurrence. No durable native transaction ID was found. Wrapper/drop/visual identity is not terminal identity. Capture exactly one success per terminal path and resource; retain source `unknown` until contextual evidence is proven. A Gold batch can contain multiple drops and must not be counted once per drop as well as once per flush.

**Contradicted:** treating `GetCount`, total-valued EXP notification, preview, drop creation or pending accumulator changes as actual awarded amounts.

Require both pinned build hashes, current live ABI/field verification, and exact byte checks before any future observer. Refuse overlapping collectors. Never reuse these RVAs on a different build. Preserve Int64 precision and fail closed above the current event schema's safe integer range. Missing or incomplete support remains Unavailable/null. Keep `reward_gold`, `reward_diamonds` and `reward_exp` disabled until the remaining gates pass; do not add an unverified-hook bypass.

The diagnostic scripts are standalone, not imported by the application. Re-running any game attachment requires user authorization and a collector conflict check. `diagnostic-host.mjs` is for short troubleshooting only, not a production publisher. Source categories and encounter identities are deliberately unresolved.
