# Mechanics research snapshot

This branch preserves the existing DPS meter code and history from commit 223e970e3e89d18b40aa1fc1aa460574c33a1ca8. It adds a point-in-time research snapshot; it does not replace the collector, desktop application, simulator entrypoints or tests.

Start with RESEARCH_CHECKPOINT.md, MECHANICS_EVIDENCE.json and HIGH_REASONING_TASKS.md. Research includes skills/gear synergy matrices, HR01/HR02 findings, telemetry coverage, native metadata/disassembly, configuration evidence, checkpoint history and validation reports. Findings retain their original numerical IDs, addresses, confidence classifications and limitations.

RESEARCH_PUBLICATION_MANIFEST.json records exact file sizes, SHA-256 checksums and Git blob IDs. Files were copied as-is from the shared research workspace without regenerating extraction or rewriting another session's conclusions. Source reports may describe historical states; publication does not promote them to new confirmations.

Game binaries, secrets, save databases, private runtime configuration, dependency/build folders and raw combat captures are intentionally omitted. References to local binaries/captures may therefore require the original local research workspace for replay. The published native JSON contains research evidence, not executable game binaries.

Native observer files whose names would be automatically discovered as tests, and application test changes, are not added to this snapshot. Other explicitly invoked research utilities may require a running game and are not executed by publication. Existing DPS meter files are inherited unchanged. Selected offline research utilities are retained as source; they are not automatically run during publication.

Snapshot: 2026-11-10T02:15:28.494Z.
