# Build report - 0000007-maintenance-health

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 141 | 1 |
| P1 Plan | 0 | primary | 1 | 83 | 0 |
| P2 Implement | 2 | primary | 7 | 454 | 3 |
| P3 Validate and Accept | 0 | primary | 1 | 117 | 0 |
| P4 Ship | 0 | primary | 0 | 3 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000007-maintenance-health

**Run speed:** standard

## Parallelism

- P2 ran U1, the deps.dev client, in a subagent. U2 and U3 ran inline at the same time, as their files did not overlap.
- A fresh-context review subagent checked the P2 code while the agent wrote the docs and ran live probes.
- P3 sent the docs edit pass to a subagent while the agent wrote the reports.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-043 idle points cut from 10 to 5 | Idle, sole maintainer, and low Scorecard summed to the threshold of 20, against the design's intent | yes, by summing the weak-sign maximum against the threshold in P0 |
| REQ-043 future dates, negative scores, and the rounded compare | The rules trusted dates and scores from deps.dev and npm without bounds | partly, by listing Scorecard's -1 value in P1 |

## Improvement suggestions

- P0: for a points table, check that the signs meant to stay under the threshold cannot reach it together.
- P3: set `NODE_USE_ENV_PROXY=1` for live Node runs in a proxied sandbox from the start.

## Stops

Stops: none. The build log holds 2 `Rework:` lines, both in P2.

- REQ-043 (U3): a live scan put 17 idle micro-packages at 20 points, so idle fell to 5.
- REQ-043 (U3): the review nits on future dates, negative scores, and the rounded compare.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-043) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 2 |
| code | primary | 1 | 0 |
| docs | inline | 1 | 0 |
