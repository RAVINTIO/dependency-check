# Build report - 0000004-registry-identity

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 153 | 1 |
| P1 Plan | 0 | primary | 1 | 108 | 1 |
| P2 Implement | 3 | primary | 7 | 469 | 2 |
| P3 Validate and Accept | 1 | primary | 2 | 154 | 1 |
| P4 Ship | 0 | primary | 0 | 17 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000004-registry-identity

**Run speed:** standard

## Parallelism

- P2 ran U1 and U2 in 2 subagents in one batch, as their files did not overlap. U3 wiring ran inline at the same time.
- A fresh-context review subagent checked the P2 diff while the agent ran live registry probes and wrote the docs.
- P3 sent the docs edit pass to a subagent while the agent wrote the verification and security reports.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-025 a run-wide failure dropped answers fetched earlier | The requirement copied the EPSS stop rule, which has no per-name cache to keep | yes, by asking what a cache holds after a failure |
| REQ-026 an entry with no URL sent its name to the public registry | The design treated a missing URL as the public registry | yes, by checking each skip rule against the privacy NFR |

The review also found 5 smaller gaps, such as differing lockfile copies and a trailing-dot host. Each got a test and a fix in P2.

## Improvement suggestions

- P0: for any lookup that sends a name to a third party, list every entry form and decide its route.
- P1: when a rule reuses an earlier ADR, check that its premises still hold.
- P2: run the review subagent before the docs unit, so the docs need one pass.
- P4: `build-log-phase.mjs next` writes the `Complete:` line, so do not log one by hand.

## Stops

Stops: none. The build log holds 2 `Rework:` lines, both in P2.

- REQ-026 (U2): the no-URL privacy leak.
- REQ-025 (U1): the cache after a run-wide failure.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-025) | 2 | ok |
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
