# Build report - 0000115-redirect-version-gate

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 19 | 1198 | 0 |
| P1 Plan | 0 | primary | 0 | 20 | 0 |
| P2 Implement | 0 | primary | 49 | 2991 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 44 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000115-redirect-version-gate

- Parallelism: none. U1 and U2 shared batch 1 but ran inline.
- Sequential: U4 followed the study in U2. U3 documented U1, U2, and U4.
- Self-corrections: 4. Two slow or stopped study runs, one run on the old pattern, and one batch error in the plan.
- Improvement: the package gate study found a navigation pattern bug that the 7-day sample hid.
- Stops: none.
- Rework: U4 joined the plan mid-P2.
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
