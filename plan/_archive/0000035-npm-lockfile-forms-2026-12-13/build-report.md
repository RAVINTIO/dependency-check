# Build report - 0000035-npm-lockfile-forms

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 4 | 265 | 0 |
| P1 Plan | 0 | primary | 2 | 125 | 0 |
| P2 Implement | 1 | primary | 14 | 893 | 0 |
| P3 Validate and Accept | 1 | primary | 2 | 132 | 0 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000035-npm-lockfile-forms

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U1 to U5 ran in sequence in the agent's own context.
- P2 sent a fresh-context review to 1 subagent while the agent wrote the docs.
- P3 sent the docs edit pass to 1 subagent while live scans of real lockfiles ran in the background.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-066 (U3) folder entries dropped their edges | The parser treated a skipped record as a skipped graph node | yes, by modelling the graph apart from the records in P1 |
| REQ-065 (U2) a `file:` entry hid nested packages | The design copied the v2 link rule without checking what v2 keeps | yes, by comparing each rule with the v3 output in P1 |
| REQ-066 (U3) stale runtime range marked shared packages dev | Root lookup used one rule for runtime and dev roots | yes, by asking which way each doubt should fail |
| REQ-066 (U3) mixed folder key hid a package | Folder detection looked at any specifier | yes, with the same question |
| REQ-067 (U1) `lockfileVersion` 1.0 skipped the manifest | A regex matched the text, not the JSON value | partly |
| REQ-067 (U4) note blamed the lockfile | The companion read reused lockfile reasons | yes |
| REQ-066 (U3) quoted block name dropped edges | Block names skipped the token reader | yes |
| REQ-066 (U3) sha1 copy beside a sha512 copy set `copiesDiffer` | The sha1 came in before the merge | yes |

## Improvement suggestions

- P1: for each parser rule, state which way a doubt fails, and check it against a security-relevant flag such as `dev`.
- P1: the test impact scan should grep for counts that scale with a list the run extends, such as lockfile names.

## Stops

Stops: none. The build log holds 8 `Rework:` lines, all in P2.

- REQ-066 (U3): folder edges, stale ranges, mixed keys, quoted block names, and sha1 merges.
- REQ-065 (U2): nested packages under a `file:` entry.
- REQ-067 (U1): `lockfileVersion` written as 1.0.
- REQ-067 (U4): note wording.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 5 (REQ-066) | 2 | breach |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 1. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 4 | 8 |
| content | inline | 1 | 0 |
