---
title: "Build Log - 0000121-obfuscated-install"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000121-obfuscated-install

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000121-obfuscated-install` |
| Pipeline start | `2026-12-31T07:15:25Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `fast` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:15:25Z` |
| End | `2026-12-31T07:18:42Z` |
| Wall clock | `3` |
| Wall clock (s) | `197` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |

- Scope Lock (happy): a `postinstall` file that evals a base64 `child_process` payload blocks the version [source: agent]
- Scope Lock (first-run): no setup changes, the check reads the tarball on the first scan [source: agent]
- Scope Lock (error): a failed tarball read gives an info finding and no block [source: agent]
- Scope Lock (continuity): the docs and ADR-0104 record the rule and its score [source: agent]
- Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-31T07:18:30Z)
- Run speed: fast (2026-12-31T07:18:35Z)
- Complete: P0 (2026-12-31T07:18:42Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:18:42Z` |
| End | `2026-12-31T07:19:46Z` |
| Wall clock | `1` |
| Wall clock (s) | `64` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-31T07:19:46Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:19:46Z` |
| End | `2026-12-31T07:23:33Z` |
| Wall clock | `3` |
| Wall clock (s) | `227` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-31T07:20:19Z)
- GREEN: U1 (2026-12-31T07:21:30Z)
- Rework: REQ-184 (U1): the young redirect test expected no tarball read for an install script (2026-12-31T07:21:41Z)
- GREEN: U1 (2026-12-31T07:21:59Z)
- Tests run: REQ-184: obfuscated-install, tarball, young-redirect, benchmark, capabilities (2026-12-31T07:21:59Z)
- Done: U1 (code, inline, medium, 2026-12-31T07:21:59Z)
- RED: U2 (2026-12-31T07:22:14Z)
- GREEN: U2 (2026-12-31T07:23:18Z)
- Done: U2 (content, inline, low, 2026-12-31T07:23:18Z)
- Tests run: full suite: 2308 passed, 0 failed (2026-12-31T07:23:31Z)
- Complete: P2 (2026-12-31T07:23:33Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:23:33Z` |
| End | `2026-12-31T07:26:13Z` |
| Wall clock | `2` |
| Wall clock (s) | `160` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Rework: REQ-184 (U1): the security review found unbounded decode work over many run calls (2026-12-31T07:25:01Z)
- Docs edit pass: subagent, 1 cycle, 2 edits in capability-checks.md, prose-check exit 0 (2026-12-31T07:25:51Z)
- Tests run: full suite: 2309 passed, 0 failed (2026-12-31T07:26:10Z)
- Complete: P3 (2026-12-31T07:26:13Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:26:13Z` |
| End | `2026-12-31T07:33:31Z` |
| Wall clock | `7` |
| Wall clock (s) | `438` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2 (2026-12-31T07:26:25Z)
- Complete: P4 (2026-12-31T07:26:25Z)

- P4 closed: 2026-12-31T07:33:31Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `18` |
| Total wall clock (s) | `1086` |
| Total agents spawned | `1` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `1` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 49s (run 52924158689, 2026-12-31T07:34:01Z)
- Merged: PR #112 (2026-12-31T07:33:31Z)
