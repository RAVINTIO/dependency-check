# Build report - 0000076-crates-gems-reputation

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 39 | 0 |
| P1 Plan | 0 | primary | 0 | 6 | 0 |
| P2 Implement | 0 | primary | 2 | 127 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 54 | 0 |
| P4 Ship | 0 | primary | 0 | 10 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000076-crates-gems-reputation

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 documented U1, so the units ran in sequence.

## Self-corrections

- U1: the new ecosystem lists sat above the constants they name, so the module failed at load. Avoidable: the constants sit in file order.

## Improvement suggestions

- P2: the identity check reports hash results per registry. A shared reason table would keep the npm and non-npm wording in step.

## Stops

Stops: none. One `Rework:` line, for the load-order fault above.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-137) | 2 | ok |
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
| unclassified | unclassified | 0 | 1 |
