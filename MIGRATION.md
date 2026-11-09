# Existing project migration

This repository imports the existing Windows LoD Meter source, without creating a replacement application.

Original source directory:
`C:\Users\theod\Documents\Codex\2026-11-09\new-chat-3\LoD-Meter`

## Included
- Existing Node/Frida capture, discovery, accounting and viewer source.
- Existing C# desktop source and both launchers.
- package.json and package-lock.json, runtime catalog and unit names.
- Existing validation result files and saved-history.json.
- First 200 real combat events in samples/combat-first-200-events.ndjson.

The original README contains historical implementation notes. Later sections describe the live bridge; earlier statements may be stale. Validation JSON files are retained results, not an executable test suite. JavaScript source syntax was checked during import. Live capture and desktop compilation were not rerun.

## Dependencies and running
Use Node >=22. Run `npm ci` in a clone to restore the locked dependencies, including Frida. The original installed node_modules remains untouched locally. Launch the desktop application using Desktop/Launch_LoD_Meter.cmd; inspect existing absolute game/runtime paths when using another PC. No game attach is performed by this migration.

## Captures
Full captures remain in the original source directory, with sizes and SHA-256 hashes in captures/manifest.json. This repository does not yet contain those full files. The sample is only an excerpt, not a complete combat session. saved-history.json contains imported saved battle reports.

To migrate the full captures after installing Git and Git LFS:
1. Clone this private repository into a new directory; do not overwrite the original.
2. Run `git lfs install` and `git lfs track "captures/*.ndjson"`.
3. Copy both original NDJSON files into captures/ in the clone.
4. Compare their SHA-256 hashes against captures/manifest.json.
5. Commit .gitattributes and captures/ and push. Confirm the LFS objects uploaded before treating this as a complete telemetry backup.

Do not add fake LFS pointers without uploading the corresponding objects.

## Credentials and local files
capture-config.json contains a local bearer token and is excluded. live-status.json and logs are also excluded. The collector generates local capture configuration as needed. Original files, installed dependencies, captures and diagnostics have not been deleted or modified.

## Development
Use this repository as the source of truth for future code changes. Keep full-capture storage and secret exclusions intact. Do not silently substitute sample events for live measurements, and keep confirmed and experimental metric attribution distinct.
