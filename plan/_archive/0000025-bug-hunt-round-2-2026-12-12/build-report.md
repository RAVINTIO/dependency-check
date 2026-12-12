# Build report - 0000025-bug-hunt-round-2

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 3 | primary | 3 | 218 | 1 |
| P1 Plan | 0 | primary | 1 | 110 | 0 |
| P2 Implement | 4 | primary | 10 | 636 | 1 |
| P3 Validate and Accept | 1 | primary | 3 | 185 | 0 |
| P4 Ship | 0 | primary | 0 | 17 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- P0 ran 3 hunters in parallel, one each for the GitHub client, the OSV client, and the feeds.
- P2 ran the body reader inline first, because every track calls it. Then 3 fix tracks ran in one batch at the same time.
- A review subagent checked the fix diff while the main context wrote the living docs.
- P3 sent the docs edit pass to a subagent, as the changed docs added 81 lines.
- P1 and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-015 an all-404 repo scored clean | The plan named the one-record 404 rule, not the all-record case | yes, with a "what if every call does this" question in P1 |
| Execution plan unit ids | A unit cell held a label after its id, so the check could not read it | yes, by keeping the unit cell to the id alone |

## Improvement suggestions

- P1: for each rule that drops data on an error, state what happens when every call hits that error.
- P1: keep unit cells in the concurrency plan to the bare id.

## Stops

Stops: none. No `Blocked:` or `Rework:` line appears in the build log.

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
| code | inline | 1 | 0 |
| code | primary | 3 | 0 |
| docs | inline | 1 | 0 |
