# Build report - 0000086-registry-cache

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 59 | 0 |
| P1 Plan | 0 | primary | 0 | 56 | 0 |
| P2 Implement | 0 | primary | 1 | 80 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 37 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000086-registry-cache

## Parallelism

- No phase ran tasks in parallel. U1 and U2 ran in order, as U2 documents U1.

## Self-corrections

- REQ-148: the spawned CLI test wrote a real home cache entry. The agent added `--no-cache` to it. Avoidable: yes, a search for `spawn(` before GREEN would have found it.

## Improvement suggestions

- P2: check each test that runs the CLI with `process.env` when a feature adds state under the home folder.

## Stops

- Stops: none.
- Rework: REQ-148 spawned CLI test, as above.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-148) | 2 | ok |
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
