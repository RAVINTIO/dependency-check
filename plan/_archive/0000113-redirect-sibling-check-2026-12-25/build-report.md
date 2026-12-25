# Build report - 0000113-redirect-sibling-check

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 35 | 0 |
| P1 Plan | 0 | primary | 0 | 25 | 0 |
| P2 Implement | 0 | primary | 1 | 76 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 20 | 0 |
| P4 Ship | 0 | primary | 0 | 8 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000113-redirect-sibling-check

- Parallelism: none. The row held one test unit and one docs unit.
- Sequential: U2 recorded the output of U1.
- Self-corrections: 2. A wrong method name on the check, and a banned date in a doc.
- Improvement: the live check run exposed the version age gap, now backlog 0000114.
- Stops: none.
- Rework: none.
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
| docs | inline | 1 | 0 |
| test | inline | 1 | 0 |
