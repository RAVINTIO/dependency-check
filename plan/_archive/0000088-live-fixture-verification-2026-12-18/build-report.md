# Build report - 0000088-live-fixture-verification

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 59 | 0 |
| P1 Plan | 0 | primary | 0 | 29 | 0 |
| P2 Implement | 0 | primary | 1 | 70 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 36 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000088-live-fixture-verification

## Parallelism

- No phase ran tasks in parallel. U1 and U2 ran in order, as U2 documents U1.

## Self-corrections

- REQ-150: the first fixture held 2011 versions in 364 KB. The recorder now keeps the earliest and latest 3 per module. Avoidable: yes, a size check on the first live body would have shown it.

## Improvement suggestions

- P0: probe each live host from the session before the design, as this run did for `api.github.com`.

## Stops

- Stops: none.
- Rework: REQ-150 fixture size, as above.
- Closed with a reason: Swift live fixtures, as `api.github.com` answers 403 from this session.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-150) | 2 | ok |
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
