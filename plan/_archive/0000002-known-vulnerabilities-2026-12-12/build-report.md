# Build report - 0000002-known-vulnerabilities

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 106 | 0 |
| P1 Plan | 0 | primary | 1 | 107 | 0 |
| P2 Implement | 4 | primary | 11 | 683 | 2 |
| P3 Validate and Accept | 0 | primary | 2 | 127 | 0 |
| P4 Ship | 0 | primary | 0 | 22 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000002-known-vulnerabilities

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 106 | 0 |
| P1 Plan | 0 | primary | 1 | 107 | 0 |
| P2 Implement | 4 | primary | 11 | 683 | 2 |
| P3 Validate and Accept | 0 | primary | 2 | 127 | 0 |
| P4 Ship | 0 | primary | 0 | 22 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- P2 ran 2 batches with 4 subagents. Batch 1 ran the REQ-005 and REQ-006 tracks at the same time.
- Batch 2 ran the REQ-007 track beside the REQ-005 and REQ-006 review.
- P3 ran in sequence in the main context. The docs edit pass covered 28 lines, under the 30-line subagent limit.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-005 endless paging and unchecked record ids | The plan applied the id filter to batch answers only and set no page cap | yes, with a threat model of a faulty OSV in P1 |
| REQ-006 MALICIOUS label and GIT ranges | The policy table reused its own keys as labels, and the plan did not name range types | yes |

## Improvement suggestions

- P1: list every field that crosses a trust boundary, and the rule for each, in the requirements.
- P2: keep a review's probe tests out of the shared suite until the fix lands. One RED paging test stalled a parallel `npm test` run.
- P3: none.

## Stops

Stops: none. Every Rework line is in the table above.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 2 | 0 |
| code | primary | 6 | 0 |
| docs | inline | 1 | 0 |
