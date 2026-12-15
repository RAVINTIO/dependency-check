# Build report - 0000057-rust-registry-checks

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 37 | 0 |
| P1 Plan | 0 | primary | 0 | 52 | 0 |
| P2 Implement | 0 | primary | 0 | 35 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 52 | 0 |
| P4 Ship | 0 | primary | 0 | 1 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000057-rust-registry-checks

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. The run had one code unit and one docs unit that documents it.
- P3 dispatched 1 subagent for the docs edit pass.

## Self-corrections

- None. P0 copied the 0000056 design with its confirmation line, so the `confirm` step refused once. Avoidable: strip that line when a design starts from a copy.

## Improvement suggestions

- P0: a design drafted from a prior run should drop the old confirmation line before the first commit.

## Stops and rework

- Stops: none.
- Rework: none.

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
| code | inline | 1 | 0 |
| content | inline | 1 | 0 |
