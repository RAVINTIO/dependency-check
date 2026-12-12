---
title: "Build Log - 0000026-bug-hunt-round-3"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000026-bug-hunt-round-3

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000026-bug-hunt-round-3` |
| Pipeline start | `2026-12-12T10:10:21Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:10:21Z` |
| End | `2026-12-12T10:12:59Z` |
| Wall clock | `2` |
| Wall clock (s) | `158` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Baseline: clean clone of eec0aa3, 429 passed, 0 failed. (2026-12-12T10:10:47Z)
- Track: light. The row is a bug hunt that fixes defects in existing code. (2026-12-12T10:10:47Z)
- Backlog 0000013: left. Lockfile v1 support is a feature, not a fix. (2026-12-12T10:10:47Z)
- Backlog 0000015: left. Report file mode belongs to the reports round. (2026-12-12T10:10:47Z)
- Hunt: 2 hunters dispatched for the score rules and the advisory rules. (2026-12-12T10:10:47Z)

P0 exchange (expected behaviour): Q: What must the round fix? / A: Each of the 11 confirmed bugs in discovery behaves as ADR-0004, ADR-0005, ADR-0007, and the data contract expect. Points and scores stay in 0 to 100. A failed check becomes a finding. A withdrawn OSV record drops out. Source: discovery hunt findings and the ADRs.

P0 exchange (acceptance check): Q: How does the round prove each fix? / A: Each bug gets a failing test first, then a fix. Each EDGE-OK case from the hunt becomes a regression test. The full suite and CI stay green. Source: ADR-0009.

P0 exchange (version): Q: Which version? / A: 0.3.3, a patch bump. The round fixes defects and adds no check area. Source: semver and rounds 1 and 2.
- Design confirmed: agent (2026-12-12T10:12:59Z)
- Run speed: standard (2026-12-12T10:12:59Z)
- Complete: P0 (2026-12-12T10:12:59Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:12:59Z` |
| End | `2026-12-12T10:13:58Z` |
| Wall clock | `0` |
| Wall clock (s) | `59` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean. (2026-12-12T10:13:58Z)
- Complete: P1 (2026-12-12T10:13:58Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:13:58Z` |
| End | `2026-12-12T10:21:56Z` |
| Wall clock | `7` |
| Wall clock (s) | `478` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `2` |
| Notes | `none` |
- In progress: U1 REQ-017 TDD track (2026-12-12T10:13:58Z)
- In progress: U2 REQ-018 TDD track (2026-12-12T10:13:58Z)
- RED: U1 REQ-017 TDD track (2026-12-12T10:17:50Z)
- GREEN: U1 REQ-017 TDD track (2026-12-12T10:17:51Z)
- Done: U1 REQ-017 TDD track (code, primary, high, 2026-12-12T10:17:51Z)
- RED: U2 REQ-018 TDD track (2026-12-12T10:17:51Z)
- GREEN: U2 REQ-018 TDD track (2026-12-12T10:17:52Z)
- Done: U2 REQ-018 TDD track (code, primary, high, 2026-12-12T10:17:52Z)
- Tests run: U1 score 141 of 141, U2 advisory 133 of 133. Full suite 521 of 521 after the gap fixes. (2026-12-12T10:17:52Z)
- Deviation: lockfile.mjs now keeps inBundle, so the integrity rule reaches bundled entries. Two whole-object parser expectations gained inBundle false. (2026-12-12T10:17:52Z)
- Deviation: one KEV test pinned 110 points and now expects 100, as ADR-0012 caps finding points. (2026-12-12T10:17:52Z)
- Deviation: last_affected equal to the installed version keeps the range open, as OSV counts that version as affected. (2026-12-12T10:17:52Z)
- Deviation: a client record that is not an object now gives the whole-repo OSV warning. (2026-12-12T10:17:52Z)
- RED: U3 living docs (docs, 2026-12-12T10:18:16Z)
- GREEN: U3 living docs (docs, 2026-12-12T10:18:17Z)
- Done: U3 living docs (docs, inline, none, 2026-12-12T10:18:17Z)
- Deviation: the usage doc word limit rose from 800 to 1000, as the integrity and check failure rules needed two items. (2026-12-12T10:18:17Z)
- Review: 3 confirmed bugs fixed in 4428134, 04b8bcc, and 7fca08d. RED tests in 5d5e4c0. (2026-12-12T10:21:56Z)
- Deviation: the S-1 test now expects floored points, 10.3 plus 9.6 scores 19. ADR-0012 records the floor rule. (2026-12-12T10:21:56Z)
- Complete: P2 (2026-12-12T10:21:56Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:21:56Z` |
| End | `2026-12-12T10:24:53Z` |
| Wall clock | `2` |
| Wall clock (s) | `177` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Docs edit pass: a subagent made 10 changes to 4 docs over 2 cycles. prose-check exit 0. (2026-12-12T10:24:42Z)
- Clean clone: 528 of 528 passed. Baseline check: no new failures. (2026-12-12T10:24:42Z)
- Complete: P3 (2026-12-12T10:24:53Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:24:53Z` |
| End | `2026-12-12T10:26:30Z` |
| Wall clock | `1` |
| Wall clock (s) | `97` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3 (review rework on score, range sort, lockfile merge) (2026-12-12T10:25:09Z)
- Complete: P4 (2026-12-12T10:25:09Z)

- P4 closed: 2026-12-12T10:26:30Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `16` |
| Total wall clock (s) | `969` |
| Total agents spawned | `5` |
| Total MCP calls | `0` |
| Phases using parallelism | `3` |
| Primary tier agent calls | `5` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 11s (run 48963091772, 2026-12-12T10:26:36Z)
- Merged: PR #6 (2026-12-12T10:26:30Z)
