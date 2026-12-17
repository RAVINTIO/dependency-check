# Build report - 0000083-cran-direct

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 67 | 0 |
| P1 Plan | 0 | primary | 0 | 55 | 0 |
| P2 Implement | 0 | primary | 1 | 84 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 81 | 0 |
| P4 Ship | 0 | primary | 0 | 10 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000083-cran-direct

- Parallelism: the docs edit pass ran in the background while the agent wrote the P3 reports.
- Sequential: U1 and U2 ran in order, as U2 documents U1.
- Self-corrections: 0. The r-registry test change was a planned test impact, not a rework.
- Improvement: none warranted.
- Stops: none. Rework: none.
- Inherited failures: none.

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
