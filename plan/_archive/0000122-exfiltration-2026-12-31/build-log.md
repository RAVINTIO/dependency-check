---
title: "Build Log - 0000122-exfiltration"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000122-exfiltration

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000122-exfiltration` |
| Pipeline start | `2026-12-31T07:26:59Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `fast` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:26:59Z` |
| End | `2026-12-31T07:28:06Z` |
| Wall clock | `1` |
| Wall clock (s) | `67` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: clean-clone npm test at the 0000121 archive code, 2309 passed, 0 failed. No code changed since that run. (2026-12-31T07:27:07Z)
- Backlog 0000127: left. It serves test stability, not this row. (2026-12-31T07:27:07Z)

- Scope Lock (happy): a `postinstall` file that posts `JSON.stringify(process.env)` blocks the version [source: agent]
- Scope Lock (first-run): no setup changes, the check reads the tarball on the first scan [source: agent]
- Scope Lock (error): a file that passes `env: process.env` to a child and calls `fetch` gives no finding [source: agent]
- Scope Lock (continuity): the docs and ADR-0105 record the rule and its score [source: agent]
- Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-31T07:28:05Z)
- Run speed: fast (2026-12-31T07:28:05Z)
- Complete: P0 (2026-12-31T07:28:06Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:28:06Z` |
| End | `2026-12-31T07:28:34Z` |
| Wall clock | `0` |
| Wall clock (s) | `28` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-31T07:28:34Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:28:34Z` |
| End | `2026-12-31T07:30:35Z` |
| Wall clock | `2` |
| Wall clock (s) | `121` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-31T07:29:06Z)
- GREEN: U1 (2026-12-31T07:29:50Z)
- Tests run: REQ-185: exfiltration, obfuscated-install, tarball, young-redirect, benchmark, capabilities (2026-12-31T07:29:50Z)
- Done: U1 (code, inline, medium, 2026-12-31T07:29:50Z)
- RED: U2 (2026-12-31T07:30:02Z)
- GREEN: U2 (2026-12-31T07:30:19Z)
- Done: U2 (content, inline, low, 2026-12-31T07:30:19Z)
- Tests run: full suite: 2317 passed, 0 failed (2026-12-31T07:30:32Z)
- Complete: P2 (2026-12-31T07:30:35Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:30:35Z` |
| End | `2026-12-31T07:31:34Z` |
| Wall clock | `0` |
| Wall clock (s) | `59` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: subagent, 1 cycle, 2 edits, prose-check exit 0 (2026-12-31T07:31:33Z)
- Complete: P3 (2026-12-31T07:31:34Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:31:34Z` |
| End | `2026-12-31T07:33:31Z` |
| Wall clock | `1` |
| Wall clock (s) | `117` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 0 (2026-12-31T07:31:45Z)
- Complete: P4 (2026-12-31T07:31:45Z)

- P4 closed: 2026-12-31T07:33:31Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `6` |
| Total wall clock (s) | `392` |
| Total agents spawned | `1` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `1` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `0` |
| Phases skipped | `none` |
- CI duration: 49s (run 52924158689, 2026-12-31T07:34:02Z)
- Merged: PR #112 (2026-12-31T07:33:31Z)
