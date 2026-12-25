# Build report - 0000112-shared-baseline-red-marker

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 78 | 0 |
| P1 Plan | 0 | primary | 0 | 18 | 0 |
| P2 Implement | 0 | primary | 1 | 107 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 37 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000112-shared-baseline-red-marker

- Parallelism: none. The row held one code unit and one docs unit.
- Sequential: U2 documented U1.
- Self-corrections: 1. The first test filter missed a capital letter.
- Improvement: check 11 now has pack tests.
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
| code | inline | 1 | 0 |
| docs | inline | 1 | 0 |
