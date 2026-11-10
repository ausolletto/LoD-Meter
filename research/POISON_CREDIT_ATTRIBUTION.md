# Verified partial poison credit attribution

2026-11-10. Only observational interception; no game files or combat state are modified.

## Evidence

Existing native extraction was reused. Additional selected DPSManager.RegisterBuffDamageToHero disassembly is in poison-credit-disassembly.json. The first probe's optional debug-emission spill was not executed in the live sample (831 missing amounts); it was not used for production attribution. A revised probe reads the credited argument from the caller's saved nonvolatile floating-point register. Native shared-source code places the amount into xmm6 and passes it via xmm2; the single-source branch passes xmm7. RegisterBuffDamageToHero preserves these caller registers on its stack before modifying them. The new observation site is RVA 0x69bca1, with offsets 128/112 selected only for exact return addresses 0xa104c0/0xa105ab. Method signature, the register-save instructions and both call sites are checked before enabling the optional hooks. capture.mjs also checks game binary/metadata hashes. No native arguments, registers, settings or combat values are written.

The revised research probe paired 273 poison ticks: 238 had credit sums within relative 1e-6 of measured HP loss, while 35 had larger gaps. Production uses a stricter rule: never increase or rescale credit amounts, and reject the entire credit set if its sum exceeds actual HP loss at all. Small rounding excess also rejects; incomplete positive credit sums leave a residual unknown.

## Production behavior

Only previously unknown poison damage (buff 100007, poison element) is buffered until its synchronous tick returns. Exactly one HP-loss event, matching receiver pointers, explicit numeric-string StatOwnerHeroIds, finite positive amounts, bounded credit count and matching native call sites are required. Credits with the same owner are merged by addition. Wrong receiver, unknown owner, missing amount, multiple hits, overflow or unsupported code leave original damage unknown. Nested scopes are separate; buffered events cannot be rebuffered during emission. Capture stop drains pending events unchanged if reconciliation has not completed.

The damage event keeps its original actual HP-loss amount, time and enemy lifetime. Optional allocations carry only explicit game amounts. Aggregation assigns those shares to units and keeps the remainder unknown. Total damage, damage-event count, kill credit and crit flags are not manufactured. Per-unit hits represent participation in a shared hit; summing them is not the number of distinct combat hits. Existing non-null damage ownership is deliberately unchanged in this increment; representative-owner attribution on already attributed shared ticks remains an open accuracy issue.

## Live result

See poison-validation-summary.json and raw capture research/poison-validation-1794272473906.ndjson. Same-event replay comparison:

- 13,319 damage events; total HP loss 17,032,234,202.59375 before and after.
- Unknown before: 791,709,814.6875; after: 721,819,418.453125.
- Verified recovery: 69,890,396.234375 across eight poison ticks.
- Those ticks retain 3,792,282.015625 as unallocated damage.
- No loss events. The sample measures attribution, not a damage increase or a stable future recovery percentage.

The eight credited real events are preserved as samples/poison-credits-verified.ndjson and replayed by automated tests. Historical captures are unchanged and receive no invented retroactive ownership. Source and packaged files were backed up under research/backups. The desktop 0.5.0 collector and aggregator assets are updated. Restart the desktop meter/capture to reload both components; existing recordings were not stopped.
