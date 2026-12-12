# Build report - 0000005-name-traps

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 118 | 1 |
| P1 Plan | 0 | primary | 1 | 83 | 1 |
| P2 Implement | 3 | primary | 7 | 478 | 2 |
| P3 Validate and Accept | 1 | primary | 2 | 157 | 1 |
| P4 Ship | 0 | primary | 0 | 15 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000005-name-traps

**Run speed:** standard

## Parallelism

- P2 ran U1 and U2 in 2 subagents in one batch, as their files did not overlap. U3 wiring ran inline at the same time.
- A fresh-context review subagent checked the P2 diff while the agent ran live probes against the list and the registry.
- P3 sent the docs edit pass to a subagent while the agent reran the probes and wrote the reports.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-032 a failed public lookup stopped later identity lookups | The design shared one registry client between 2 checks with different failure stakes | yes, by asking what a shared failure state stops |
| REQ-031 an extra lockfile digest passed as a mirror | The ADR-0015 hash rule asked for one shared digest, not all | yes, by testing a mix of real and forged digests |

The review also found a typosquat warn on git and bundled entries, and 2 wording notes. Each got a fix in P2.

## Improvement suggestions

- P0: when a check reuses another check's client, decide whether a failure in one may stop the other.
- P1: give each hash rule a test with one real digest and one forged digest.
- P3: the docs edit pass found 6 wrong claims, so run a fact check of the docs against the code in P2.
- P4: `docs-check ship` reads committed files, so commit an ADR revision before the check.

## Stops

Stops: none. The build log holds 2 `Rework:` lines, both in P2.

- REQ-032 (U3): the shared registry failure state.
- REQ-031 (U2): the mirror with an extra digest.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-031) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 1 | 0 |
| code | primary | 3 | 2 |
| docs | inline | 1 | 0 |
