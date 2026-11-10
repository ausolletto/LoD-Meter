# Legend of Defenders integration

The integration branch combines the existing meter, portable Windows app and curated research without merging into main. Existing branch history is retained as merge ancestry. The isolated validation checkout does not alter another session's worktree.

## Sources and ancestry

| Branch | Incorporated head | Relationship |
|---|---|---|
| main | 43f18de710a95b23d91d51b3d72cc0eb0a05b516 | Original main and all ancestors retained |
| codex/dps-meter-0.6.1 | 83fcc200996a5b0c37968c25c02e1ec907b3cee4 | Authoritative application baseline and first integration parent; descends from reference reports |
| codex/live-attribution-replay-simulator | f286f8d10f21c3d68e1e38e4893f970c9acab046 | Ancestor of desktop/report line |
| codex/portable-windows-desktop | a651d4eae76b81222b965c1ca3468e1753b0bd2e | Includes intermediate 5b57395662ac334f66fb3faaafd8fc8420c27ea0 and live line |
| codex/reference-combat-reports | 223e970e3e89d18b40aa1fc1aa460574c33a1ca8 | Desktop/report ancestor of attribution head |
| research/mechanics-checkpoint-2026-11-10-dps-attribution | ad7fe3b2c8ae63bda888846baa83443880c1f7c1 | Application integration parent |
| research/mechanics-checkpoint-2026-11-10 | de95ab97f2c358474e1b8eea462088afa3abbf5e | Ancestor of update and synergy heads |
| research/mechanics-checkpoint-2026-11-10-update-1 | 72b3b21f7b42f3ad3e001ecc79398414c6cb69ef | Research integration parent |
| research/mechanics-checkpoints-2026-11-10 | d02f47078db3b712c3e478c11b57a438a5e08853 | Separate research integration parent |
| research/skills-synergies-checkpoint-2026-11-10 | b4891ab31745c6e3157bee5d10ff5e64e11851bd | Latest scoped synergy integration parent |

After the user announced the 0.6.1 release branch, all ten remote branches were checked again. Shared ancestors are not replayed as duplicate changes. The merge commit uses the authoritative 0.6.1 head as first parent plus the four independent research leaf heads above. Main is already an ancestor. Publication uses GitHub Git objects because local Git HTTPS credentials cannot authenticate. No existing ref is force-pushed.

## Resolution and application scope

Application files follow codex/dps-meter-0.6.1 exactly. Its 82 files outside .gitattributes, .gitignore, README.md and package.json are byte-identical, including the collector, attribution, reports, Windows packaging, release tests and mechanics database. The four overlaps add hash preservation, exclusions, integration navigation and a separate diagnostic test command; the release test runner is unchanged. research/integration-validation/application-baseline.json pins every source blob. The earlier local-app-snapshot.json is retained only as superseded initial provenance. No new gameplay formula is inferred.

Old research branches' application snapshots do not overwrite that code. The 0.6.1 mechanics database is identical to the selected latest research database; its 63 claims are also checked against checkpoint statements/formulas/statuses. One Solar evidence-detail variant is retained. Differing research artifacts remain under research/integration-archive/ with original branch/path provenance in research/integration-validation/branch-selection.json. The latest skill-synergy subtree replaces the earlier 30-finding package with its source-validated 43-finding package; all older versions remain in Git history.

Live capture code retains HP-loss measurement, same-target nested-hit subtraction, event deduplication, explicit owner scopes, summon/turret attribution and guarded native poison partitions. Unreconciled poison amounts and unknown ownership remain separate. Recording/replay, per-unit/source/element reports, observed recovery and Castle defense, and the partial simulator remain available. No synthetic prediction is injected into measured damage.

HR02 is a separate research diagnostic module. Its seven Confirmed conditional rules retain native triggers, configuration/raw units and evidence references. Its proposal remains unapplied and disabled; it is not imported by the production meter or simulator. No fitted 2×/1.2× correction or magnitude-derived ownership was adopted.

## Integration edits

- The authoritative release's explicit offline test runner is preserved; a separate diagnostic command is added. The initial pre-release integration attempt's unsafe discovery failure remains documented.
- Missing bounded sample/catalog dependencies and the pre-HR01 database fixture are included.
- Native evidence tests accept a checked function-entry reference as well as an explicit instruction range; they still resolve class/name/RVA and every supplied endpoint.
- HR02 archive validation accepts an explicit external read-only archive root.
- Gear/coverage builders accept explicit external private inputs; private inventory/setup files remain unpublished.
- research/mechanics-registry.json provides 113 namespaced source references: 63 core findings, 43 synergy findings and seven HR02 diagnostic rules. Overlapping claims are retained. No entry automatically enables an optimizer.
- Byte-preserving Git attributes protect pinned research hashes on Windows.
- Five integration reports, exact file-change manifest and validation artifacts accompany the branch.

## Limits

See VALIDATION_REPORT.md for executed checks and the initial discovery error. No new live experiment, instrumentation activation or game attachment succeeded. Live behavior and remaining damage-order/proc/restoration hypotheses are unresolved. HR01 inactivity alone never authorizes HR02 activation.

Raw recordings, private save/inventory/configuration files, credentials, dependencies, game binaries and generated desktop distributions remain local. Small curated test fixtures and existing research summaries are versioned. Main is unchanged; the pull request requires user review before merge.
