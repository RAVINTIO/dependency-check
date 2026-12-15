# Build report - 0000073-actions-registry-checks

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 47 | 0 |
| P1 Plan | 0 | primary | 0 | 39 | 0 |
| P2 Implement | 0 | primary | 1 | 74 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 41 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000073-actions-registry-checks

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 documented U1, so the units ran in sequence.

## Self-corrections

Self-corrections: none.

## Improvement suggestions

- P1: `docs/decisions-index.md` reached its 400-word limit. Each new ADR adds a row, so the limit needs a review before the next few rows.
- P3: the docs edit pass reverted the only change to `dependency-graph.md`, which reopened its ship trigger. The pass brief could name the trigger files.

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
| code | inline | 1 | 0 |
| content | inline | 1 | 0 |
