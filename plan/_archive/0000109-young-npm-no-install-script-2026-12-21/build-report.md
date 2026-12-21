# Build report - 0000109-young-npm-no-install-script

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 1 | primary | 63 | 3801 | 1 |
| P1 Plan | 0 | primary | 0 | 29 | 0 |
| P2 Implement | 0 | primary | 4 | 251 | 0 |
| P3 Validate and Accept | 0 | primary | 4 | 242 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000109-young-npm-no-install-script

- Parallelism: a study subagent measured 15 signals live in P0. Units ran in turn after that.
- Sequential: U2 read the summary field from U1, and U3 documented U2.
- Self-corrections: 2. The first test expected `package/` paths. The first mutation run left 12 survivors in the new code.
- Improvement: give a study subagent a scratch path, as the design hook blocks repo writes before P0 ends.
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
