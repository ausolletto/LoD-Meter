# Current-build DPS preparation validation

Local Windows validation on 16 November 2026. No game attachment, native hook
activation, save modification or production release was performed.

| Check | Result |
| --- | --- |
| Application suite, Node 22.21.0 | 380/380 passed |
| Application suite, Node 24.22.1 | 380/380 passed |
| Combined diagnostic suites, each Node version | 54/54 passed |
| Current research contract and bundled script | 3 observation hooks; 16 guarded methods; 7 field layouts; passed |
| Windows x64 research package, both Node versions | Compiled; native WinForms/replay/readiness/self-tests passed |
| Six recent/recovered recordings | 311,336 events; full replay outputs match preserved Combat Coverage implementation |
| Two historical recordings | 2,600,347 events; 17 accounting fields match installed 0.6.1 |
| All eight recordings | Repeat replay deterministic; original raw/journal/manifest evidence unchanged |
| Independent exact-HP conversion review | 199,812 signed cases match hardware binary64 rounding |
| Source privacy/ancestry audit | Passed; original production agent sources unchanged |
| Normal package exclusion audit | Research hosts/private data absent |
| Installed current-build preparation | File hashes, actual process/module, observer conflicts, cleanup history, ports and storage passed; no attachment |

The 46,750-event reference retains 1,681 kills, 120 unknown kill owners,
5,739 verified critical flags (5,659 critical and 80 noncritical), and last
recorded killer Dragon Mom, ID 1014. Incomplete recordings remain incomplete.
New events are not inferred or added to historical captures.

Focused regressions cover precision lost by a rounded HP getter, compensation
renormalization, exact nested same-target subtraction, separate targets/threads,
cross-thread ambiguity, lifetime changes, duplicate scope termination, scope
overflow, nonfinite/aggregate overflow, delayed/fatal lifecycle delivery,
partial-install cleanup, repeated failed stop, native byte mismatch/restoration,
unsupported reward/crit rejection, fresh paths and session isolation. WinForms
checks cover blocked/malformed readiness, preserved replay, fresh repeated
preflight sessions, wrong-session responses and restored noncompact layout.

The installed normal collector intentionally still rejects the new build.
The isolated adapter is a research candidate, not a validated production port.
Displayed totals retain the existing binary64 engine; exact per-hit represented
HP differences remain available in the new diagnostic event fields. Critical,
optional source/proc/reward and alternate-mode coverage remain unavailable.

The next gate is one separately approved 60-second current-build test. Require
complete delivery, raw/journal equality, deterministic replay, inspected HP-pair
evidence and independently verified native restoration before considering normal
collector integration. The new GitHub workflow runs offline Windows packaging
on Node 22 and 24; local results above are not a claim about remote CI status.
