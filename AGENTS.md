# Legend of Defenders research access

For game-mechanics work, start with [`research/CURRENT_BUILD.json`](research/CURRENT_BUILD.json). Verify the installed game's build and critical hashes before treating a finding as current. The JSON identifies the versioned `knowledgebase.sqlite` and its SHA-256; follow [`research/KNOWLEDGEBASE_GUIDE.md`](research/KNOWLEDGEBASE_GUIDE.md) to query it read-only.

Query the existing database before researching a mechanic. Read each finding's conditions, limitations, confidence and original evidence pointers. Confidence 1 is a narrow native-verified claim, 2 configuration, 3 live observation, 4 incomplete and 5 unknown or contradictory. Never promote an inference, configuration possibility or archived observation into a broader verified rule.

Use [`research/mechanics-atlas/ATLAS.md`](research/mechanics-atlas/ATLAS.md) for system paths and [`research/mechanics-atlas/INTERACTIONS.json`](research/mechanics-atlas/INTERACTIONS.json) for bounded cross-system deductions. Preserve prior build directories, historical revisions, source hashes and numerical IDs when updating research. Keep private saves, recordings, game binaries and account data out of the repository.

Do not begin new reverse engineering, game attachment or diagnostic capture unless the task explicitly requests it. Changes to this research foundation should remain separate from application and release work.

