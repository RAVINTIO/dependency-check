# Build report - 0000085-vex-output

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 39 | 0 |
| P1 Plan | 0 | primary | 0 | 29 | 0 |
| P2 Implement | 0 | primary | 2 | 129 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 49 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000085-vex-output

## Parallelism

- No phase ran tasks in parallel. U1 and U2 ran in order, as U2 documents U1.

## Self-corrections

- None.

## Improvement suggestions

- P2: the `usage.md` word limit cost two commit tries again. The next output row should trim the flag table before it adds a row.

## Stops

- Stops: none.

## Inherited failures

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
