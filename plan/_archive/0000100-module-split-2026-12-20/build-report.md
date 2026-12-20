# Build report - 0000100-module-split

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 47 | 0 |
| P1 Plan | 0 | primary | 0 | 0 | 0 |
| P2 Implement | 2 | primary | 2 | 130 | 1 |
| P3 Validate and Accept | 0 | primary | 0 | 59 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000100-module-split

- Parallelism: two subagents split the two modules at once, with disjoint files.
- Sequential: U3 docs waited for U1 and U2.
- Self-corrections: 0.
- Improvement: add a `jsconfig.json` so `tsc` can check the JSDoc types after a move.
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
| unclassified | unclassified | 2 | 0 |
