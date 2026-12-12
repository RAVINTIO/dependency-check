---
title: "Build Log - 0000028-bug-hunt-round-5"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000028-bug-hunt-round-5

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000028-bug-hunt-round-5` |
| Pipeline start | `2026-12-12T10:41:21Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:41:21Z` |
| End | `2026-12-12T10:46:45Z` |
| Wall clock | `5` |
| Wall clock (s) | `324` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Baseline: clean clone of f8b5662, 569 of 569 passed. 2 hunters dispatched in parallel: end-to-end flows, and docs against behaviour. (2026-12-12T10:41:56Z)
- Track: light. The row is a bug hunt that fixes defects in existing code. (2026-12-12T10:46:44Z)
- Backlog 0000013 and 0000030: left. Each one is a feature, not a fix. (2026-12-12T10:46:44Z)
- Hunt E-6, E-7, E-8, and D-7: out of scope. E-7 and E-8 go to backlog 0000031 and 0000032. (2026-12-12T10:46:44Z)

P0 exchange (expected behaviour): Q: What must the round fix? / A: Each of the 11 confirmed bugs in scope. A late rate limit writes the partial report and exits 1 if it holds a block, else 3. One package version gets one decision in every repo of a run. A crafted name or version skips its repo. Source: discovery hunt findings, ADR-0005, ADR-0010, and the data contract.

P0 exchange (acceptance check): Q: How does the round prove each fix? / A: Each bug gets a failing test first, then a fix. Each EDGE-OK case from the hunt becomes a regression test. The full suite and CI stay green. Source: ADR-0009.

P0 exchange (version): Q: Which version? / A: 0.3.5, a patch bump. The round fixes defects and adds no check area. Source: semver and rounds 1 to 4.
- Design confirmed: agent (2026-12-12T10:46:44Z)
- Run speed: standard (2026-12-12T10:46:44Z)
- Complete: P0 (2026-12-12T10:46:45Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:46:45Z` |
| End | `2026-12-12T10:47:58Z` |
| Wall clock | `1` |
| Wall clock (s) | `73` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean. ADR-0014 proposed. Version 0.3.5. (2026-12-12T10:47:58Z)
- Complete: P1 (2026-12-12T10:47:58Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:47:58Z` |
| End | `2026-12-12T10:55:11Z` |
| Wall clock | `7` |
| Wall clock (s) | `433` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `3` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- RED: U4 (code, 2026-12-12T10:48:33Z)
- GREEN: U4 (code, 2026-12-12T10:48:43Z)
- Done: U4 (code, primary, high, 2026-12-12T10:48:43Z)
- Deviation: the round 4 bidi test now expects a space for U+2028, as ADR-0014 sets. (2026-12-12T10:48:43Z)
- RED: U2 (code, 2026-12-12T10:49:06Z)
- GREEN: U2 (code, 2026-12-12T10:49:23Z)
- Done: U2 (code, primary, high, 2026-12-12T10:49:23Z)
- Deviation: the v2-with-link fixture drops its versionless entry, and its test no longer expects a silent skip. ADR-0014 makes that entry skip the repo. (2026-12-12T10:49:23Z)
- RED: U1 (code, 2026-12-12T10:50:05Z)
- GREEN: U1 (code, 2026-12-12T10:50:06Z)
- Done: U1 (code, primary, high, 2026-12-12T10:50:06Z)
- Deviation: U1 ran in a subagent, so its test and fix commits landed after GREEN. RED: 7 of 10 failed. One req-004 test now expects an ELOOP lockfile to skip with exit 0, as ADR-0014 sets. (2026-12-12T10:50:06Z)
- Deviation: the usage doc word limit rose from 1100 to 1200 for the round 5 rules. (2026-12-12T10:50:15Z)
- RED: U3 (code, 2026-12-12T10:50:36Z)
- GREEN: U3 (code, 2026-12-12T10:50:37Z)
- Done: U3 (code, primary, high, 2026-12-12T10:50:37Z)
- Deviation: U3 ran in a subagent, so its commits landed after GREEN. RED: 8 of 13 failed. One S-1 test now expects the per-package 404 warn, as ADR-0014 sets. (2026-12-12T10:50:37Z)
- RED: U5 (docs, 2026-12-12T10:50:48Z)
- GREEN: U5 (docs, 2026-12-12T10:50:49Z)
- Done: U5 (docs, inline, none, 2026-12-12T10:50:49Z)
- P2 review: 3 gaps fixed in 672979f and bcdd065, with tests in fd55d56 and 3b2235d. Transient open errors stop the scan, and one hidden character rule covers reports and reasons. (2026-12-12T10:55:11Z)
- P2 review: 2 design notes accepted. A partial JSON report has no marker (R-026), and a versionless git entry skips its repo (A-010). (2026-12-12T10:55:11Z)
- Complete: P2 (2026-12-12T10:55:11Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:55:11Z` |
| End | `2026-12-12T14:34:48Z` |
| Wall clock | `219` |
| Wall clock (s) | `13177` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: a subagent made 12 changes to 4 docs in 1 cycle. prose-check exit 0. (2026-12-12T14:34:36Z)
- Clean clone: 614 of 614 passed. Baseline check: no new failures. (2026-12-12T14:34:36Z)
- Complete: P3 (2026-12-12T14:34:48Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:34:48Z` |
| End | `2026-12-12T14:36:52Z` |
| Wall clock | `2` |
| Wall clock (s) | `124` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3 (review rework on transient open errors, format characters, and stderr reasons) (2026-12-12T14:35:01Z)
- Complete: P4 (2026-12-12T14:35:01Z)

- P4 closed: 2026-12-12T14:36:52Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `235` |
| Total wall clock (s) | `14131` |
| Total agents spawned | `6` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `6` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 17s (run 48986385796, 2026-12-12T14:36:58Z)
- Merged: PR #8 (2026-12-12T14:36:52Z)
