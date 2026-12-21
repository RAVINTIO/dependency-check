# Build report - 0000104-coverage-test-selection

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 106 | 0 |
| P1 Plan | 0 | primary | 0 | 44 | 0 |
| P2 Implement | 1 | primary | 5 | 311 | 1 |
| P3 Validate and Accept | 1 | primary | 2 | 169 | 1 |
| P4 Ship | 0 | primary | 0 | 22 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000104-coverage-test-selection

- Parallelism: a subagent built the cache (U2) while the agent built the coverage reader (U1). A review subagent ran in P3 beside the self-mutation run.
- Sequential: U3 waited for U1 and U2, and U4 documented U3.
- Self-corrections: 2. The first cold run took 31 s against a 23 s target, so test files now run without `--test`. The P3 review found 3 defects.
- Improvement: strip runner env such as `NODE_TEST_CONTEXT` in any tool that spawns `node --test` from a test.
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
| code | inline | 2 | 0 |
| docs | inline | 1 | 0 |
| unclassified | unclassified | 1 | 0 |
