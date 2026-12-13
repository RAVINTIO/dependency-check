# Build report - 0000010-reputation

**Run speed:** standard

## Parallelism

- P2 ran U1 to U4 inline, as each unit built on the one before.
- A fresh-context review subagent checked the P2 code while the agent ran the live probe.
- P3 sent the docs edit pass to a subagent while the agent wrote the verification and security reports.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-052 standalone exemption and name length limit | The P0 sample held only popular libraries, which all have dependents | yes, by sampling young CLIs and platform binaries in P0 |
| REQ-052 prepare skipped a mixed-source name | Duplicate removal ran before the private-entry filter | partly |

## Improvement suggestions

- P0: sample a weak-sign rule on the kind of package it targets, not only on popular libraries.
- P0: probe an endpoint's rate limit and input limits before the design relies on it.

## Stops

Stops: none. The build log holds 2 `Rework:` lines, both in P2.

- REQ-052 (U2): the live probe found CLIs and platform binaries trip the 0-dependents rule, and long names fail the search.
- REQ-052 (U2): the review found `prepare` skipped a name whose first entry came from a private host.

## Inherited failures

Inherited failures: none.
