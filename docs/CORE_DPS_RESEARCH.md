# Current-build core DPS research test

This prepares the existing standalone meter for Steam build 26682698 without
activating a new production collector. The normal Start capture button retains
the historical build protection. Its new Check capture action is read-only and
does not attach. A blocked start preserves the loaded replay. Live polling
rejects a response from another session and marks stale responses unavailable.

The separate research host is explicitly enabled from the command line only
after user approval. It does not install into the game directory or change saves,
equipment, targeting, native arguments or return values. It is not a release.

## Why the old collector cannot be reused unchanged

The game changed the HP terminal from Single to Double, moved the relevant
methods and added a compensated HP remainder. See CURRENT_DPS_ABI.md and
research/core-dps/native-contract.json for type resolution, exact file hashes,
field offsets, byte guards and bounded native evidence. Merely replacing the
old accepted file hashes would leave an invalid ABI and inaccurate HP reads.

The new adapter takes both Double HP components before/after an existing HP
callback. It differences their exact binary values using BigInt, clamps actual
remaining HP at zero, and subtracts nested same-target HP losses exactly once.
This preserves small observed losses that disappear if the components are
rounded into one large Number before subtraction. Original pairs and the exact
binary delta are retained in the event. The existing damage display still uses
binary64 Numbers; conversion rounding is explicitly labeled, and overflow fails
the session. This does not change reward Int64 accounting or historical replay.

This is measured net HP loss within a callback, not a universal accepted-damage
or damage-request contract. Healing/inconsistent nested changes mark the session
incomplete. Otherverse and damage routes outside this callback remain unverified.
Delivery completeness is distinct from coverage of every game mechanic.

## Enabled observation and deliberately missing coverage

| Observation | Current RVA | Purpose |
| --- | --- | --- |
| SimpleEnemy.ProcessIncomingDamageHit | 0x5cf1c0 | Paired Double HP change and immediate current-attacker context |
| SimpleEnemy.Die | 0x5bc810 | Successful death transition and native lethal-attacker mapping |
| SimpleEnemy.OnEnable | 0x5cd380 | Enemy lifetime/reuse separation |

There are three interceptors, sixteen guarded methods and seven verified field
layouts. Getter dependencies and verification-only health setters/commit methods
are not additional interceptors. No setter/commit method is invoked by the agent.
All signatures, static/instance flags, return types, runtime addresses, field
types/offsets and prefixes must agree before the first interceptor is installed.
The host independently reads all guarded ranges before loading the observation
script and compares them again after unloading it.

CurrentAttacker and lethal-pointer hero mappings are kept distinct. Missing
owners stay unknown; temporal proximity is never used. Optional poison share,
turret/summon/status attribution scopes, proc counts, Castle recovery and all
Gold/Diamond/Rift hooks are absent from this minimal host. Critical flags are
unavailable: no unknown hit is labeled noncritical. The host rejects incoming
reward/proc events, true unsupported capabilities and any damage crit flag.

## Preparation and separately approved test

Build with `Desktop/build-desktop.ps1 -CoreResearch -OutputDirectory <NEW_G_FOLDER>`.
Use the package's bundled Node. Choose one fresh UUID and use it in both paths:

```powershell
$session = [guid]::NewGuid().ToString()
$package = '<G_PATH_TO_CORE_RESEARCH_PACKAGE>'
& "$package\runtime\node.exe" "$package\app\research\core-dps\observe.mjs" `
  --prepare --check-process `
  --game-root 'E:\SteamLibrary\steamapps\common\Legend of Defenders' `
  --output "G:\LoD-Meter\Recordings\Current\core-dps-$session" `
  --temp-dir "G:\LoD-Meter\Temp\core-dps-$session" `
  --session $session --seconds 60 --max-events 150000 `
  --min-free-mib 2048 --max-session-mib 512 --max-temp-mib 128
```

Require matching actual process/module and installed-file hashes, no detected
observer conflict, clear cleanup history, available cooperative lock/viewer ports,
and sufficient disk space. Preparation creates neither recording nor helper-temp
folders and never imports Frida. It cannot check the runtime ABI or in-memory
bytes; those additional fail-closed checks occur before observation in an
approved attachment. A successful preparation is not approval.

Present the resolved command and obtain explicit approval. Only then replace
`--prepare --check-process` with `--attach --approved`, preserving the same fresh
UUID and paths. Do not automatically retry. Start with ordinary waves; Otherverse
or other special modes need their own coverage checks.

Limits: 60 seconds; 150,000 native events; batches at most 2,000; host backlog
10,000; viewer batches 500; 64 nested HP scopes per thread; 256 simultaneous scope
threads; 100,000 tracked enemy pointers; wire 128 MiB/4 MiB per message; managed
session 512 MiB; helper temp 128 MiB; 16 MiB cleanup reserve. Minimum free space is
2,048 MiB plus the session budget on every checked volume. Helper temp usage is
sampled, not an operating-system quota. Process TEMP/TMP go to G:, with no change
to machine-wide variables. The system volume is checked read-only.

Outputs: immutable `capture-SESSION.ndjson`, `journal-SESSION.ndjson`, both session
manifests, `native-wire-SESSION.ndjson`, and lifecycle/status evidence. Successful
stop requires complete delivery, byte-identical raw/journal files, successful
stop/unload/detach, and independently matching native restoration bytes. Every
listener detach is attempted even if another fails. Unconfirmed cleanup blocks
reuse of the same game process through the existing history quarantine.

After the approved test, replay raw and journal independently, compare complete
snapshots, and reconstruct HP pair differences from wire events. Inspect nested
same-target hits, large-HP small hits, null/unknown owners, death lifetimes and
boundary intervals. Require no unexplained loss, overflow, skipped evidence or
native mismatch. Offline tests alone do not verify real gameplay coverage.
