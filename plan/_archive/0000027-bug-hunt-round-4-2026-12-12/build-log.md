---
title: "Build Log - 0000027-bug-hunt-round-4"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000027-bug-hunt-round-4

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000027-bug-hunt-round-4` |
| Pipeline start | `2026-12-12T10:26:45Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:26:45Z` |
| End | `2026-12-12T10:29:55Z` |
| Wall clock | `3` |
| Wall clock (s) | `190` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Baseline: clean clone of 7e14a1f, 528 of 528 passed. 2 hunters dispatched in parallel: reports and CLI. (2026-12-12T10:27:20Z)
- Track: light. The row is a bug hunt that fixes defects in existing code. (2026-12-12T10:29:42Z)
- Backlog 0000013: left. Lockfile v1 support is a feature, not a fix. (2026-12-12T10:29:42Z)
- Backlog 0000015: taken. R-5 is the same report file mode defect. (2026-12-12T10:29:42Z)
- Hunt C-5: out of scope. Reading npm-shrinkwrap.json changes the scanned file, so it goes to the backlog. (2026-12-12T10:29:42Z)

P0 exchange (expected behaviour): Q: What must the round fix? / A: Each of the 9 confirmed bugs in discovery. Reports get mode 0600, a random exclusive temporary file, a name that never replaces a file, and cleanup on failure. Markdown escapes link syntax and control characters. A closed pipe, a missing folder, or an empty path never gives a misleading exit code. Source: discovery hunt findings, backlog 0000015, and the usage exit code table.

P0 exchange (acceptance check): Q: How does the round prove each fix? / A: Each bug gets a failing test first, then a fix. Each EDGE-OK case from the hunt becomes a regression test. The full suite and CI stay green. Source: ADR-0009.

P0 exchange (version): Q: Which version? / A: 0.3.4, a patch bump. The round fixes defects and adds no check area. Source: semver and rounds 1 to 3.
- Design confirmed: agent (2026-12-12T10:29:42Z)
- Run speed: standard (2026-12-12T10:29:55Z)
- Complete: P0 (2026-12-12T10:29:55Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:29:55Z` |
| End | `2026-12-12T10:31:18Z` |
| Wall clock | `1` |
| Wall clock (s) | `83` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean. ADR-0013 proposed. Version 0.3.4. (2026-12-12T10:31:18Z)
- Complete: P1 (2026-12-12T10:31:18Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:31:18Z` |
| End | `2026-12-12T10:37:08Z` |
| Wall clock | `5` |
| Wall clock (s) | `350` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- RED: U1 (code, 2026-12-12T10:32:17Z)
- GREEN: U1 (code, 2026-12-12T10:32:48Z)
- Done: U1 (code, primary, high, 2026-12-12T10:33:00Z)
- RED: U2 (code, 2026-12-12T10:33:44Z)
- GREEN: U2 (code, 2026-12-12T10:33:45Z)
- Done: U2 (code, primary, high, 2026-12-12T10:33:45Z)
- Deviation: U2 ran in a subagent that left commits to the main context, so the test and fix commits landed after GREEN. RED output: 16 of 129 failed. (2026-12-12T10:33:45Z)
- RED: U3 (docs, 2026-12-12T10:33:52Z)
- GREEN: U3 (docs, 2026-12-12T10:33:53Z)
- Done: U3 (docs, inline, none, 2026-12-12T10:33:53Z)
- Deviation: the usage doc word limit rose from 1000 to 1100 for the round 4 report and CLI rules. (2026-12-12T10:33:56Z)
- Review: 2 findings left. GFM bare autolinks stay, and CLI tests leave temp folders in the OS temp dir. Neither touches the repo or a decision. (2026-12-12T10:37:08Z)
- Complete: P2 (2026-12-12T10:37:08Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:37:08Z` |
| End | `2026-12-12T10:39:35Z` |
| Wall clock | `2` |
| Wall clock (s) | `147` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- P2 review: 4 low findings fixed in the last 4 P2 commits. Cleanup keeps the first error, bidi characters show as ?, and the CLI checks --path before --out. (2026-12-12T10:37:14Z)
- Docs edit pass: a subagent made 10 changes to 4 docs in 1 cycle. prose-check exit 0. (2026-12-12T10:39:24Z)
- Clean clone: 569 of 569 passed. Baseline check: no new failures. (2026-12-12T10:39:24Z)
- Complete: P3 (2026-12-12T10:39:35Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:39:35Z` |
| End | `2026-12-12T10:41:05Z` |
| Wall clock | `1` |
| Wall clock (s) | `90` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 4 (review rework on cleanup errors, bidi characters, path order, and exclusive create test) (2026-12-12T10:39:57Z)
- Complete: P4 (2026-12-12T10:39:57Z)

- P4 closed: 2026-12-12T10:41:05Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `14` |
| Total wall clock (s) | `860` |
| Total agents spawned | `5` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `5` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `4` |
| Phases skipped | `none` |
- CI duration: 11s (run 48964421692, 2026-12-12T10:41:12Z)
- Merged: PR #7 (2026-12-12T10:41:05Z)
