LoD Meter - Windows x64 companion (experimental capture)

INSTALL AND LAUNCH
Extract the entire ZIP into a directory, including its runtime and node_modules
folders. Double-click LoD_Meter.exe. Do not run the executable inside the ZIP.
The existing native WinForms window opens and starts its local viewer service;
no browser, system Node installation or administrator access is required.
Requires Windows x64 with .NET Framework 4.8 (included in current Windows).
The executable is unsigned. Build provenance is the PR and Actions run that
produced the artifact. No public release or code-signing claim is made.

CAPTURE
Run Legend of Defenders normally. Click Start capture, then Stop capture when
finished. Close the app to stop its owned collector and service; the game is never
closed. Live capture remains experimental: delayed procs, Castle recovery,
critical coverage and Kill Gold reward ownership are incomplete.

Game location: automatic discovery checks standard Steam installations and
libraryfolders.vdf. For a custom installation, set the LOD_GAME_ROOT environment
variable to the directory containing GameAssembly.dll and Legend of Defenders_Data
before starting the app. LOD_STEAM_ROOT can specify a Steam installation root.
No game binaries are supplied or modified. The runtime catalog hashes must match;
never bypass the hash check. Discovery reads current runtime metadata and writes
a new catalog in application data; a new catalog alone does not validate hook
semantics after a game update. Revalidation against game reports is still required.

DATA AND MIGRATION
Journals, raw captures, logs, stop requests and local configuration are stored in
%LOCALAPPDATA%\LoD-Meter, independently of the extracted application directory.
Optional LOD_METER_DATA_DIR sets another writable directory (use an absolute path).
Application files can be read-only. Keep backups of this data directory; it may
contain private telemetry and local authentication configuration. Do not share it
as part of an application ZIP. Do not run multiple collectors into one data folder.

Private historical reports and captures are intentionally not distributed in this
ZIP. The initial Saved reports list is empty. Original source-project files are
not deleted or rewritten. To copy old logs/captures and saved reports, from a
terminal in this extracted directory run:
  .\runtime\node.exe .\migrate-data.mjs "C:\path\to\old\LoD-Meter"
Also run it on the old captures subdirectory if it contains full recordings.
Original files stay intact; recordings/logs go into a dated imports folder.
Saved reports are copied to application data only when no report file exists.
Tokens, stop requests and old build catalogs are not migrated automatically.
Replay preserved files with:
  .\runtime\node.exe .\replay.mjs "C:\path\to\recording.ndjson"
For legitimate historical arrival-order regressions append --legacy-order.
A viewer restart starts fresh accounting; it does not load an old journal.
Archive an old events.ndjson before starting a new session if needed for replay.

TROUBLESHOOTING
Check %LOCALAPPDATA%\LoD-Meter\desktop-capture.log for capture startup errors.
If localhost port 8765 is occupied, the app will not replace or stop that service.
To reuse another LoD Meter service, supply its matching LOD_METER_TOKEN privately
in the app environment, or a matching capture-config.json in application data.
Missing/stale credentials fail closed. Never paste a token in a public issue.
Otherwise stop the existing service yourself and retry. Older services without
/api/auth must be stopped by their owner and restarted using the new application.
Do not delete journals to resolve an authentication error.

A changed game hash blocks capture. Do not edit the expected hash to force it.
Missing Node/Frida or a native module error usually means an incomplete extraction
or security software quarantine: re-extract the complete verified artifact. A
journal write failure blocks ingestion until recovery; preserve raw capture and
journal copies before repairing a torn final record. See the PR's reliability
notes for full recovery policy. The local service listens only on loopback.

VALIDATION SCOPE
Windows CI checks extracted-package assets/hashes, bundled Node/Frida loading,
WinForms startup, local authentication/readiness, owned-service shutdown,
external-service preservation and replay. These checks do not attach to the game.
Real-game capture, visual layout and collector stop/detach still require manual
Windows validation. Node and third-party dependency licenses are included with
those distributions; THIRD-PARTY.txt identifies the bundled versions and sources.
