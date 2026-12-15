# Build report - 0000060-dotnet-registry-checks

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 14 | 0 |
| P1 Plan | 0 | primary | 0 | 28 | 0 |
| P2 Implement | 0 | primary | 0 | 41 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 46 | 0 |
| P4 Ship | 0 | primary | 0 | 2 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000060-dotnet-registry-checks

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. The run had one code unit and one docs unit that documents it.
- P3 dispatched 1 subagent for the docs edit pass.

## Self-corrections

- None. `run-start` first refused the id `0000060-nuget-registry-checks`, as the roadmap row reads `0000060-dotnet-registry-checks`.

## Improvement suggestions

- P0: take the feature id from the roadmap row, not from the backlog title.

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
