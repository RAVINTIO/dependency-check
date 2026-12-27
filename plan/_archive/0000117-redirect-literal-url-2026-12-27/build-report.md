# Build report - 0000117-redirect-literal-url

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 38 | 0 |
| P1 Plan | 0 | primary | 0 | 19 | 0 |
| P2 Implement | 0 | primary | 24 | 1463 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 37 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000117-redirect-literal-url

- Parallelism: none. Each unit depended on the one before.
- Sequential: U2 shared a test file with U1. U3 measured U1 and U2. U4 recorded U3.
- Self-corrections: 3. The declared-name rule, a dropped JSDoc block, and redundant branches in the `exports` read.
- Improvement: a sibling run before the study caught the `const` variant early.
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
| code | inline | 2 | 0 |
| docs | inline | 1 | 0 |
| test | inline | 1 | 0 |
