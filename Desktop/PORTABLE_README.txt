LoD Meter - portable Windows x64 app

1. Extract the entire ZIP into a writable folder. Keep app/ and runtime/ beside the EXE.
2. Double-click LoD Meter.exe. No terminal, npm, or separately installed Node is needed.
3. Choose Game folder if necessary, then open Legend of Defenders.
4. Click Start capture. Click Stop capture to finish a recording.

Data/ beside the EXE holds recordings, preferences, local authentication configuration,
and logs. Open recordings opens that folder. Keep Data/ when updating the app.
Closing the meter stops only its own collector. The game stays open.

Replay recording opens a recorded .ndjson file without attaching to the game.
The real 200-event excerpt under app/samples is available for a quick replay check.
It is a short excerpt, not a complete session, and never feeds the live display automatically.

Requires Windows 10/11 x64 with .NET Framework 4.8. Node and Frida are bundled.
If the game runs as administrator, the meter may require matching privileges.
A changed game build is rejected by the existing hash guard; update/discovery is needed.
For errors, see Data/desktop-capture.log.

Damage is measured enemy HP loss. Unknown ownership stays uncredited. Missing crit,
recovery, rewards and Rift telemetry remain unavailable. Optional attribution hooks
are experimental; the portable package does not complete the combat simulator.

Refined reports: Breakdown expands unit damage into source or element rows with
share, hits, average hit and DPS. Effects groups observed calls by effect and unit.
CC landing/immunity percentages require verified outcome events and remain unavailable
until captured. Boss & defense shows sampled General/Boss DR and their combined
stat-layer reduction. Compact and Always on top provide a smaller floating view.

To reuse an existing recordings/settings folder, launch with:
  "LoD Meter.exe" --data-dir "C:\path\to\existing\Data"
The desktop shortcut can carry this argument when updating versions.

0.6.1 adds verified non-hero Mechanics and poison Reconciliation views.
The full held-back poison portion is separate from the small native share gap.
Unknown ownership is not inferred from the last attacker or damage size.
Historical recordings without proof keep their original classification.

Managed updates: use the Updates tab after the one-time reviewed G: setup.
See UPDATER.md. Preview builds have no production update trust key.
