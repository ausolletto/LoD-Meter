LoD Meter 0.4.0 - portable Windows x64 app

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
