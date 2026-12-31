# Build report - 0000123-pypi-content

**Run speed:** fast

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 99 | 0 |
| P1 Plan | 0 | primary | 0 | 41 | 0 |
| P2 Implement | 0 | primary | 3 | 228 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 79 | 0 |
| P4 Ship | 0 | primary | 0 | 24 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000123-pypi-content

- Parallelism: none. The row held one code unit and one docs unit.
- Sequential: U2 documented U1.
- Self-corrections: 1. A live read flagged the setuptools `.pth` shim. Unit tests built from guesses could not have caught it, so a live read was the right check.
- Improvement: P1 can list known benign `.pth` lines, from setuptools, virtualenv, and editable installs, as test cases.
- Stops: none.
- Rework: REQ-186 (U1) once, for the self-correction above.
- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-186) | 2 | ok |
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
