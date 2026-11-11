# Legend of Defenders General Knowledge

For Codex Cloud research, use repository branch `general-knowledge` as the canonical reference. The main application and Windows Beta remain separate.

For game-mechanics work, start with [`research/CURRENT_BUILD.json`](research/CURRENT_BUILD.json). Verify the installed game's build and critical hashes before treating a finding as current. The JSON identifies the versioned `knowledgebase.sqlite` and its SHA-256; follow [`research/KNOWLEDGEBASE_GUIDE.md`](research/KNOWLEDGEBASE_GUIDE.md) to query it read-only.

Query the existing database before researching a mechanic. Read each finding's conditions, limitations, confidence and original evidence pointers. Confidence 1 is a narrow native-verified claim, 2 configuration, 3 live observation, 4 incomplete and 5 unknown or contradictory. Never promote an inference, configuration possibility or archived observation into a broader verified rule.

Use [`research/mechanics-atlas/ATLAS.md`](research/mechanics-atlas/ATLAS.md) for system paths, [`research/mechanics-atlas/INTERACTIONS.json`](research/mechanics-atlas/INTERACTIONS.json) for bounded cross-system deductions, and [`research/mechanics-atlas/ENEMY_WAVE_SCALING.md`](research/mechanics-atlas/ENEMY_WAVE_SCALING.md) with its [evidence ledger](research/mechanics-atlas/ENEMY_WAVE_EVIDENCE.json) for enemy and wave claims. The Atlas links focused stat-system and attack-event supplements. Preserve prior build directories, historical revisions, source hashes, numerical IDs and exact formulas when updating research. Keep private saves, recordings, game binaries and account data out of the repository.

In Codex Cloud, follow that sequence before new game-specific work: read `CURRENT_BUILD.json`, verify the published database hash, query the knowledgebase for existing findings, then read the relevant Atlas pages and evidence. Cloud checks can validate published data and calculations; without the local game files, report native byte and installed-build checks as unavailable rather than rerun or infer them. Keep verified mechanics separate from hypotheses and retain the original evidence scope.

Do not begin new reverse engineering, game attachment or diagnostic capture unless the task explicitly requests it. Changes to this research foundation should remain separate from application and release work.

For an explicitly authorized research sequence, begin each topic from the latest `origin/general-knowledge`. Finish its evidence ledger, validators and review before merging that topic into `general-knowledge`; verify the merged branch before starting another topic. Never chain unpublished research PRs or merge to `main` as part of this workflow.

