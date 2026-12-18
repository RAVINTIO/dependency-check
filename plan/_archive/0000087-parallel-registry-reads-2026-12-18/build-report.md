# Build report - 0000087-parallel-registry-reads

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 49 | 0 |
| P1 Plan | 0 | primary | 0 | 33 | 0 |
| P2 Implement | 0 | primary | 2 | 126 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 90 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000087-parallel-registry-reads

## Parallelism

- No phase ran tasks in parallel. U1 and U2 ran in order, as U2 documents U1.

## Self-corrections

- REQ-149: the AC-1 test looked for a URL it never sent. Avoidable: yes, a dry read of the test list would have caught it.

## Improvement suggestions

- P3: live timing on a shared network swings by a factor of 6. Report the median of several alternating runs, as this run did.

## Stops

- Stops: none.
- Rework: REQ-149 AC-1 assertion, as above.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-149) | 2 | ok |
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
