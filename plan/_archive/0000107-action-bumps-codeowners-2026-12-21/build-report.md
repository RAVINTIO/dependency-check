# Build report - 0000107-action-bumps-codeowners

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 62 | 0 |
| P1 Plan | 0 | primary | 0 | 6 | 0 |
| P2 Implement | 0 | primary | 0 | 43 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 23 | 0 |
| P4 Ship | 0 | primary | 0 | 7 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000107-action-bumps-codeowners

- Parallelism: none. The row held one config unit and one docs unit.
- Sequential: U2 documented U1.
- Self-corrections: 0.
- Improvement: read upstream tags with `git ls-remote` when the API scope excludes the action repos.
- Stops: one. The row waited for the human to name the code owner.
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
| config | inline | 1 | 0 |
| docs | inline | 1 | 0 |
