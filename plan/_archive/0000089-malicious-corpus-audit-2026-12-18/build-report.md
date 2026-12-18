# Build report - 0000089-malicious-corpus-audit

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 107 | 0 |
| P1 Plan | 0 | primary | 0 | 12 | 0 |
| P2 Implement | 0 | primary | 1 | 110 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 117 | 0 |
| P4 Ship | 0 | primary | 0 | 8 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build Report - 0000089-malicious-corpus-audit

## Parallelism

- No phase ran tasks in parallel. U1 and U2 ran in order, as U2 documents U1 and files its misses.

## Self-corrections

- REQ-151: the first live audit counted `integrity-missing` as a catch on every package. The audit lockfile holds no hashes, so `classify` now sets that check aside. Avoidable: yes, a look at each finding's reason before the first count would have shown it.

## Improvement suggestions

- P2: read each finding's reason on the first live run of any audit before you count results.

## Stops

- Stops: none.
- Rework: REQ-151 audit artefact, as above.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-151) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-151) | 2 | ok |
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
