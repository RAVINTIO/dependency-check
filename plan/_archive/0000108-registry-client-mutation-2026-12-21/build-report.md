# Build report - 0000108-registry-client-mutation

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 94 | 0 |
| P1 Plan | 0 | primary | 0 | 28 | 0 |
| P2 Implement | 5 | primary | 4 | 270 | 1 |
| P3 Validate and Accept | 0 | primary | 0 | 38 | 0 |
| P4 Ship | 0 | primary | 0 | 1 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000108-registry-client-mutation

- Parallelism: five subagents each took one module in one batch.
- Sequential: U6 recorded the scores after U1 to U5.
- Self-corrections: 0.
- Improvement: give each subagent the exact score command and the disable rule, so equivalent mutants carry reasons.
- Stops: one. The five RED markers shared one baseline time, and the human approved an exception. Backlog 0000111 follows up.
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
| unclassified | unclassified | 5 | 0 |
