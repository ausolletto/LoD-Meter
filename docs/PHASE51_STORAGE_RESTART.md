# Storage restart and capture safety

Historical machine/session validation details are retained in the original development commits, not republished in the Beta integration tip. This guide is runtime-neutral.

Keep recordings, journals and account settings in the external data directory. StorageGuard performs free-space preflight, budgets and low-water monitoring before/during a user-started capture; temporary files use the configured data/temp directory. Failed or mismatched writes fail incomplete and preserve raw evidence for explicit recovery.

Inspect lifecycle/storage diagnostics before retrying; never label an interrupted recording complete or guess missing events. Stop the collector normally and retain manifests. No restart, capture or research attachment is authorized by this document.

See docs/CAPTURE_LIFECYCLE.md, storage-guard.mjs, target-guard.mjs and their automated tests for executable requirements. For the owner-approved G: managed layout and migration see FIRST_BETA_OWNER_RUNBOOK.md.
