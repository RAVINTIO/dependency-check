# Build report - 0000008-release-behaviour

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 123 | 0 |
| P1 Plan | 1 | primary | 1 | 64 | 3 |
| P2 Implement | 2 | primary | 4 | 290 | 3 |
| P3 Validate and Accept | 0 | primary | 2 | 125 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000008-release-behaviour

**Run speed:** standard

## Parallelism

- P2 ran U1, U2, and U3 inline, as each unit was small and U3 needed the other 2.
- A fresh-context review subagent checked the P2 code while the agent ran live probes and wrote the docs.
- P3 sent the docs edit pass to a subagent while the agent wrote the evidence and the P4 drafts.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-046 weak signs need a release under 365 days old | Weak signs from 2 checks stacked on old releases to reach the threshold | yes, by scanning a full lockfile with every check in P0, not one check's sample |
| REQ-046 equal publish times and leading zeros | Edge cases in time and version text | partly |

## Improvement suggestions

- P0: sample a weak-sign rule inside a full scan, so signs from other checks show their combined effect.
- P1: state an age window for any rule that reads release history.

## Stops

Stops: none. The build log holds 2 `Rework:` lines, both in P2.

- REQ-046 (U2): a live scan found 10 old versions warning on stacked weak signs, so weak signs need a recent release.
- REQ-046 (U2): the review nits on equal publish times and leading zeros.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-046) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 2 |
| docs | inline | 1 | 0 |
