# Build report - 0000059-php-registry-checks

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 41 | 0 |
| P1 Plan | 0 | primary | 0 | 55 | 0 |
| P2 Implement | 0 | primary | 1 | 66 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 46 | 0 |
| P4 Ship | 0 | primary | 0 | 1 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000059-php-registry-checks

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. The run had one code unit and one docs unit that documents it.
- P3 dispatched 1 subagent for the docs edit pass.

## Self-corrections

- None. One deviation: the design said a PHP package with no lockfile licence gets no finding. The build gives the no-licence warn, which fits Composer. The design and ADR-0057 changed to match.

## Improvement suggestions

- P0: when a lockfile already holds a field, check the case where it is empty before the rules table lands.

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
