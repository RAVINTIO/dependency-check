# Build report - 0000082-weekly-download-sources

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 68 | 0 |
| P1 Plan | 0 | primary | 0 | 43 | 0 |
| P2 Implement | 0 | primary | 1 | 77 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 66 | 0 |
| P4 Ship | 0 | primary | 0 | 9 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000082-weekly-download-sources

- Parallelism: the docs edit pass ran in the background while the agent wrote the P3 reports.
- Sequential: U1 and U2 ran in order, as U2 documents U1.
- Self-corrections: 0.
- Improvement: P0 could probe every source a row names before the brief, as this row's NuGet, RubyGems, and pub sources closed on a P0 read.
- Stops: none before the run. The previous turn stopped for three blocked hosts, and the human allowed them. Rework: none.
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
