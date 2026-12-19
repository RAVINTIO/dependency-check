# Build report - 0000094-swift-live-fixtures

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 97 | 0 |
| P1 Plan | 0 | primary | 0 | 57 | 0 |
| P2 Implement | 0 | primary | 1 | 117 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 65 | 0 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000094-swift-live-fixtures

- Parallelism: the baseline suite ran in the background during P0. No subagent ran.
- Sequential: U1, U2, and U3 ran in order, as each depends on the one before.
- Self-corrections: 0.
- Improvement: P0 could probe deps.dev for each ecosystem whose primary source this session can't reach.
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
| content | inline | 3 | 0 |
