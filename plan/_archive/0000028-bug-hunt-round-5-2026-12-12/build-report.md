# Build report - 0000028-bug-hunt-round-5

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 2 | primary | 5 | 324 | 1 |
| P1 Plan | 0 | primary | 1 | 73 | 0 |
| P2 Implement | 3 | primary | 7 | 433 | 1 |
| P3 Validate and Accept | 1 | primary | 219 | 13177 | 0 |
| P4 Ship | 0 | primary | 0 | 13 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000028-bug-hunt-round-5

**Run speed:** standard

## Parallelism

- P0 ran 2 hunters in parallel, one for end-to-end flows and one for docs against behaviour.
- P2 ran U1 and U3 in subagents while U2 and U4 ran inline, all in one batch. A review subagent then checked the fix diff.
- P3 sent the docs edit pass to a subagent, as the changed docs added 99 lines.
- P1 and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-021 a transient open error skipped the repo | The requirement said "any code" and named no transient case | yes, by splitting each error list into lasting and transient causes |
| REQ-024 some format and filler characters passed | The rule listed ranges, not Unicode categories | yes, by starting from the `Cf` and `Cc` categories |
| REQ-024 stderr reasons kept the old rule | Two modules held their own copy of the rule | yes, by keeping one shared rule from the start |

## Improvement suggestions

- P1: for each error list, name which errors a retry may fix.
- P1: build character rules from Unicode categories, not hand ranges.
- P2: keep a rule that two modules need in one shared module.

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
| code | primary | 4 | 0 |
| docs | inline | 1 | 0 |
