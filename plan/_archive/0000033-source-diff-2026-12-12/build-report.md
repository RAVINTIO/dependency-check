# Build report - 0000033-source-diff

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 136 | 1 |
| P1 Plan | 0 | primary | 1 | 79 | 1 |
| P2 Implement | 3 | primary | 15 | 937 | 1 |
| P3 Validate and Accept | 1 | primary | 3 | 207 | 0 |
| P4 Ship | 0 | primary | 0 | 26 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000033-source-diff

**Run speed:** standard

## Parallelism

- P2 ran U1 and U2 in 2 subagents in one batch, as their files did not overlap. U3 rules ran inline at the same time.
- A fresh-context review subagent checked the P2 code while the agent wrote the docs and ran live probes.
- P3 sent the docs edit pass to a subagent while the agent wrote the reports.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-037 the tar reader missed paths that npm extracts | The reader followed the tar format, not npm's extract behaviour | yes, by testing against node-tar's rules in P1 |
| REQ-039 doc names, root scripts, and the declared folder | The rules trusted names and publisher fields without a second sign | yes, by asking how a publisher could steer each input |
| REQ-039 name lookups, in-place TypeScript, and the gate | Cost limits and compile-in-place layouts were not in the design | partly |
| REQ-039 zod, esbuild, svelte, and lucide-react warned | The P0 prototype sampled 7 packages, none with built root files | yes, by sampling 30 packages in P0 |
| REQ-039 esbuild matched the wrong folder | One shared `bin/` file outscored the right folder | yes, with the same wider sample |

## Improvement suggestions

- P0: prototype a heuristic rule on at least 30 real packages before the design fixes it.
- P1: for a reader of a hostile format, name the reference consumer, here npm's extract, and test against its rules.
- P3: probe a rate-limited API early in the session, before shared quota runs out.

## Stops

Stops: none. The build log holds 5 `Rework:` lines, all in P2.

- REQ-037 (U1): path normalising, bad headers, type 7, pax bytes, and digest keys.
- REQ-039 (U3): doc names, root scripts, and the declared folder.
- REQ-039 (U3): in-place TypeScript, name lookups, and the gate.
- REQ-039 (U3): live false positives led to the same-extension rule.
- REQ-039 (U3): weak folder matches and scripts built from `src/`.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 4 (REQ-039) | 2 | breach |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 1. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 2 | 4 |
| code | primary | 2 | 1 |
| docs | inline | 1 | 0 |
