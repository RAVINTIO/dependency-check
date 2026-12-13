# Build report - 0000052-pnpm-yarn-berry

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 5 | 336 | 0 |
| P1 Plan | 0 | primary | 2 | 127 | 0 |
| P2 Implement | 0 | primary | 494 | 29690 | 0 |
| P3 Validate and Accept | 0 | primary | 4 | 278 | 0 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000052-pnpm-yarn-berry

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U1 to U5 ran in sequence in the agent's own context.
- P3 sent a fresh-context code review to 1 subagent while live scans and the clean clone ran.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-070 (U3) Yarn 2 patch range dropped its edge, and a direct patch was not direct | The design gave patch entries no record and never named direct flags for them | yes, by testing a manifest patch range in P2 |
| REQ-071 (U4) the Yarn 2+ pattern matched scp-style git URLs | The pattern took any protocol word | yes, by listing real protocols |
| REQ-068 (U1) a list item after a key read as text | The plain value rule had no list check | partly |

## Improvement suggestions

- P0: check the newest release of each tool for a fresh lockfile format before the design.
- P2: run each parser on every real sample before GREEN, not only in P3.

## Stops

Stops: none. The build log holds 3 `Rework:` lines, all from the P3 review.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-068) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 4 | 3 |
| content | inline | 1 | 0 |
