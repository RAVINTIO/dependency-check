# Build report - 0000124-rubygems-content

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 68 | 0 |
| P1 Plan | 0 | primary | 0 | 23 | 0 |
| P2 Implement | 0 | primary | 2 | 145 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 39 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000124-rubygems-content

- Parallelism: none. The row held one code unit and one docs unit.
- Sequential: U2 documented U1.
- Self-corrections: 0.
- Improvement: P3 confirmed the reader saw a real `extconf.rb`, so a clean result was not empty by accident. Later rows can keep that check.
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
