# Build report - 0000009-capability-diff

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 140 | 0 |
| P1 Plan | 1 | primary | 0 | 57 | 4 |
| P2 Implement | 1 | primary | 8 | 522 | 4 |
| P3 Validate and Accept | 2 | primary | 2 | 132 | 1 |
| P4 Ship | 0 | primary | 0 | 23 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000009-capability-diff

**Run speed:** standard

## Parallelism

- P2 ran U1 to U4 inline, as each unit built on the one before.
- A fresh-context review subagent checked the P2 code while the agent wrote the docs and ran the live probe.
- P3 sent the docs edit pass to a subagent while the agent wrote the verification and security reports.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-048 minified loads, global calls, template names, duplicate entries | Patterns tested on readable code only | yes, by sampling minified bundles in P0 |
| REQ-049 an oversized previous file gave false capabilities | The scan cap hid a file on one side only | yes, by testing each cap on both sides of a diff |

## Improvement suggestions

- P0: sample text patterns on minified and bundled releases, not only on readable source.
- P1: for any diff rule, state what happens when one side holds data the scan skipped.

## Stops

Stops: none. The build log holds 2 `Rework:` lines, both in P2.

- REQ-048 (U1): the review found minified loads, global calls, template names, and duplicate entries missed or double-counted.
- REQ-049 (U2): the review found an oversized previous file gave false capabilities.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-048) | 2 | ok |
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
