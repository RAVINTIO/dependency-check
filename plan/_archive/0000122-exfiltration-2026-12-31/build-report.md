# Build report - 0000122-exfiltration

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 67 | 0 |
| P1 Plan | 0 | primary | 0 | 28 | 0 |
| P2 Implement | 0 | primary | 2 | 121 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 59 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000122-exfiltration

- Parallelism: none. The row held one code unit and one docs unit. P3 dispatched 1 subagent for the docs edit pass.
- Sequential: U2 documented U1.
- Self-corrections: 0.
- Improvement: P1 set the decode cap from the row 0000121 security finding, so P3 found nothing new.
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
| content | inline | 1 | 0 |
