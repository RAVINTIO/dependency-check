# Build report - 0000001-scan-skeleton

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 113 | 0 |
| P1 Plan | 0 | primary | 2 | 161 | 0 |
| P2 Implement | 6 | primary | 10 | 622 | 3 |
| P3 Validate and Accept | 1 | primary | 2 | 159 | 1 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- P2 ran 3 batches from the concurrency plan with 6 subagents. Batch 1 ran the REQ-001, REQ-002, and REQ-003 tracks at the same time.
- The REQ-004 track ran beside the first improvement review.
- P3 ran 1 subagent for the docs edit pass beside the security review.
- P0, P1, and P4 ran in sequence in the main context, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-002 workspace, null, and alias entries | The plan contract did not cover these lockfile shapes | yes, with a fuller lockfile survey in P1 |
| REQ-002 non-object JSON and null root | The parser read fields before it checked the type | yes |
| REQ-003 backslash and newline in Markdown | The escape list in the plan named only the pipe and the backtick | yes |
| REQ-004 GitHub 500 stops the scan | The plan named only auth and rate limit errors | yes |
| REQ-004 timeout on one repo and crash exit code | The plan did not define exit codes for unexpected errors | yes |
| REQ-003 raw HTML in Markdown (P3) | The escape list missed HTML characters | yes |

## Improvement suggestions

- P1: define the full error model and the full escape set in the requirements before P2.
- P2: run the improvement review on the CLI track before the docs unit starts.
- P3: none.

## Stops

Stops: none. Every Rework line is in the table above.

## Inherited failures

Inherited failures: none.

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
| code | inline | 5 | 0 |
| code | primary | 11 | 0 |
| config | inline | 1 | 0 |
| content | primary | 1 | 0 |
| docs | inline | 1 | 0 |
