LoD Meter portable Windows desktop app

For users: extract the full portable ZIP and open LoD Meter.exe. Node and Frida are
bundled. Choose the game folder, open the game, then click Start capture. Stop capture
and closing the app detach only its own collector. Recordings and preferences stay
in Data/ beside the EXE. Replay recording reads NDJSON without attaching to the game.

Build from source on Windows x64 with Node >=22 and .NET Framework 4.8:
  npm ci
  powershell -NoProfile -ExecutionPolicy Bypass -File Desktop/build-desktop.ps1

Output: dist/LoD-Meter-0.5.0-win-x64/ and its ZIP. An existing output directory is
never removed or overwritten; choose -OutputDirectory for another build. The build
fetches the matching Node license if not cached, compiles the native GUI, bundles
dependencies, and verifies the native window, bundled Frida, and real-event replay.
GitHub's Windows desktop package workflow publishes the ZIP as a workflow artifact.

Developer launchers Launch_LoD_Meter.cmd and Launch LoD Meter.cmd are retained.
They compile the two C# source files and use the developer's Node installation.
Their writable data is Desktop/Data/. No browser or terminal stays open during use.

The portable app uses an isolated localhost port and does not adopt or stop an
existing collector. Historical captures are not copied into distributable packages.
No player saves, bearer tokens, or existing capture configurations are bundled.

See PORTABLE_README.txt for runtime requirements and Data/desktop-capture.log for
diagnostics. Measurement and attribution limitations remain visible in the app.

Refined reports: Breakdown expands unit damage into source or element rows with
share, hits, average hit and DPS. Effects groups observed calls by effect and unit.
CC landing/immunity percentages require verified outcome events and remain unavailable
until captured. Boss & defense shows sampled General/Boss DR and their combined
stat-layer reduction. Compact and Always on top provide a smaller floating view.

To reuse an existing recordings/settings folder, launch with:
  "LoD Meter.exe" --data-dir "C:\path\to\existing\Data"
The desktop shortcut can carry this argument when updating versions.
