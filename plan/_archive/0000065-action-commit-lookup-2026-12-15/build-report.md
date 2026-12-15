# Build report - 0000065-action-commit-lookup

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 54 | 0 |
| P1 Plan | 0 | primary | 0 | 48 | 0 |
| P2 Implement | 0 | primary | 1 | 102 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 30 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000065-action-commit-lookup

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 wired the U1 functions into the scan, so the units ran in sequence.

## Self-corrections

Self-corrections: none.

## Improvement suggestions

- P0: the backlog entry named the GitHub API. Discovery found git's ref list, which needs no token and no API quota.
- P1: the plan first listed a parser change that the build did not need. The design and plan record the change.

## Stops

Stops: none. The build log holds no `Rework:` line.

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
| content | inline | 1 | 0 |
