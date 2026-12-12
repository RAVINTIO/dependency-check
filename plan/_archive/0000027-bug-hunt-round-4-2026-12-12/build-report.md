# Build report - 0000027-bug-hunt-round-4

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 2 | primary | 3 | 190 | 1 |
| P1 Plan | 0 | primary | 1 | 83 | 0 |
| P2 Implement | 2 | primary | 5 | 350 | 1 |
| P3 Validate and Accept | 1 | primary | 2 | 147 | 0 |
| P4 Ship | 0 | primary | 0 | 22 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000027-bug-hunt-round-4

**Run speed:** standard

## Parallelism

- P0 ran 2 hunters in parallel, one for the report writer and one for the CLI and scan driver.
- P2 ran U1 inline while a subagent ran U2 at the same time. A review subagent then checked the fix diff.
- P3 sent the docs edit pass to a subagent, as the changed docs added 73 lines.
- P1 and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-019 a cleanup error hid the first error | The design named cleanup, not a cleanup that fails | yes, by asking what happens when each cleanup step fails |
| REQ-019 bidi and zero-width characters passed | The requirement named only control characters | yes, by listing every character class that can hide text |
| REQ-020 a bad `--path` still made the `--out` folder | The plan ordered the folder step before the path check | yes, by ordering every check before any side effect |
| REQ-019 no test proved exclusive create | The test planted links only at the old names | yes, by checking each test fails when the fix is removed |
| P3 agent count | The `next 3` call recorded 0 agents, not 1 | yes, by counting the docs edit subagent before the call |

## Improvement suggestions

- P1: order every input check before any side effect, such as a folder create.
- P2: for each cleanup step, state what happens if the step itself fails.
- P2: run each new test once against the unfixed code, or a mutated copy, to prove it can fail.

## Stops

Stops: none. No `Blocked:` or `Rework:` line appears in the build log.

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
| code | primary | 2 | 0 |
| docs | inline | 1 | 0 |
