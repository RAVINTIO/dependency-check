# Build report - 0000098-coverage-gap-tests

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 51 | 0 |
| P1 Plan | 0 | primary | 0 | 32 | 0 |
| P2 Implement | 4 | primary | 11 | 685 | 1 |
| P3 Validate and Accept | 0 | primary | 0 | 39 | 0 |
| P4 Ship | 0 | primary | 0 | 9 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000098-coverage-gap-tests

- Parallelism: four subagents wrote one test file each at once, with disjoint modules. Each ran coverage and the mutation runner on its own modules.
- Sequential: U5 docs waited for U1 to U4.
- Self-corrections: 0.
- Improvement: run the mutation runner on every module once, to find the next weakest tests.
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
| docs | inline | 1 | 0 |
| unclassified | unclassified | 4 | 0 |
