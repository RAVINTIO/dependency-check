# Build report - 0000043-java-maven

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 87 | 0 |
| P1 Plan | 0 | primary | 0 | 50 | 0 |
| P2 Implement | 0 | primary | 3 | 194 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 63 | 0 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000043-java-maven

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 shared a test file with U1, so the units ran in sequence.

## Self-corrections

- REQ-088 (U1): the test expected direct names in the wrong order. Avoidable: the parser keeps first-seen order, and the test author missed it.

## Improvement suggestions

- P2: `docs/usage.md` sits at its word limit. Each new CLI flag needs a trim elsewhere in that doc.

## Stops

Stops: none. The build log holds one `Rework:` line, for REQ-088, with the cause above.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-088) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 2 | 0 |
| content | inline | 1 | 0 |
| unclassified | unclassified | 0 | 1 |
