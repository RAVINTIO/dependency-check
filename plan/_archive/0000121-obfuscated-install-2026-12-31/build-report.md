# Build report - 0000121-obfuscated-install

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 197 | 0 |
| P1 Plan | 0 | primary | 1 | 64 | 0 |
| P2 Implement | 0 | primary | 3 | 227 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 160 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000121-obfuscated-install

- Parallelism: none. The row held one code unit and one docs unit. P3 dispatched 1 subagent for the docs edit pass.
- Sequential: U2 documented U1.
- Self-corrections: 2. The young redirect test expected no tarball read for an install script. A P2 full-suite run would have caught it, so it was avoidable. The security review added a cap on decode work. A P1 risk on decode cost named it, so a P2 cap test would have avoided it.
- Improvement: P1 can turn each cost risk into a test with a time bound.
- Stops: none.
- Rework: REQ-184 (U1) twice, for the 2 self-corrections above.
- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-184) | 2 | ok |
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
