# Build report - 0000075-hackage-registry-checks

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 58 | 0 |
| P1 Plan | 0 | primary | 0 | 5 | 0 |
| P2 Implement | 0 | primary | 1 | 70 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 35 | 0 |
| P4 Ship | 0 | primary | 0 | 9 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000075-hackage-registry-checks

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 documented U1, so the units ran in sequence.

## Self-corrections

Self-corrections: none.

## Improvement suggestions

- P2: the R and Hackage clients share DESCRIPTION-style field parsing. A later row could move it to one module.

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
