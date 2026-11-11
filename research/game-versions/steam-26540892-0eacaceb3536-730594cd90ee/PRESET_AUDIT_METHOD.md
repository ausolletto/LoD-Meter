# Preset audit method

Use audit_presets.py against a verified immutable save copy. It extracts presets 2 and 8 directly from heroSelect.teams, resolves exact gear UIDs to item/config/affix IDs, and validates current category pools, enabled flags, weights, substat counts, duplicate IDs, enhancement bounds and orange eligibility. It preserves raw values and scoped evidence; it never writes to the source save.

Detailed results and account data stay in the local archive. The audit distinguishes confirmed saved facts and proven mechanical constraints from configuration-described tradeoffs and unresolved runtime eligibility. Legal alternative IDs are configuration candidates, not proof of ownership or improved performance. Do not infer a treasure loadout from a hero-preset index: treasure presets are independent.
