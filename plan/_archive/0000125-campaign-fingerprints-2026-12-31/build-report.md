# Build report - 0000125-campaign-fingerprints

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 114 | 0 |
| P1 Plan | 0 | primary | 0 | 32 | 0 |
| P2 Implement | 0 | primary | 3 | 226 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 179 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000125-campaign-fingerprints

- Parallelism: 1 subagent ran the docs edit pass while the agent wrote the P3 reports. P2 units ran in sequence, as U2 documents U1.
- Self-corrections: 2. The young-redirect and tarball tests expected fewer tarball calls (avoidable with the plan's test impact rows). The seed list missed a third live shape (avoidable with a full sweep in P0).
- Improvement: P0 should sweep the whole campaign account before it fixes the seed list.
- Stops: none. Rework: 2 lines, causes as above.
- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-188) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 1 | 1 |
| content | inline | 1 | 0 |
| unclassified | unclassified | 0 | 1 |
