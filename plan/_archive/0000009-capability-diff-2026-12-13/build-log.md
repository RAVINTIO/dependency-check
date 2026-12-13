---
title: "Build Log - 0000009-capability-diff"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000009-capability-diff

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000009-capability-diff` |
| Pipeline start | `2026-12-13T02:58:36Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-13T02:58:36Z` |
| End | `2026-12-13T03:00:56Z` |
| Wall clock | `2` |
| Wall clock (s) | `140` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- P0 exchange (problem): Q: What must this row add? / A: Compare what each release can do with the release before it. Source: north-star area 4. (2026-12-13T03:00:56Z)
- P0 exchange (source): Q: Where does the code come from? / A: The registry tarballs, through the existing tarball client. Source: discovery. (2026-12-13T03:00:56Z)
- P0 exchange (method): Q: How does it find capabilities? / A: Text patterns in JavaScript files, with no parser, per ADR-0002. Source: sampler. (2026-12-13T03:00:56Z)
- P0 exchange (noise): Q: Which additions may warn alone? / A: Obfuscation, child process, and dynamic code. 0 of 112 sampled pairs added any. Source: sample. (2026-12-13T03:00:56Z)
- P0 exchange (cost): Q: How does it bound downloads? / A: Releases under 365 days old, 4 at once, a shared cache, and a flag. Source: ADR-0020. (2026-12-13T03:00:56Z)
- P0 exchange (policy): Q: How does it score? / A: 40 obfuscation, 20 child process or eval, 10 network or big patch, 5 filesystem. Source: ADR-0019. (2026-12-13T03:00:56Z)
- P0 exchange (version): Q: Which version? / A: 0.10.0, a minor bump from 0.9.0. Source: run-start output. (2026-12-13T03:00:56Z)
- Scope Lock (happy path): A recent release that adds an obfuscated child process loader warns. [source: agent] (2026-12-13T03:00:56Z)
- Scope Lock (first-run path): The caches start empty in each run and need no stored state. [source: agent] (2026-12-13T03:00:56Z)
- Scope Lock (error path): An unreadable tarball gives one info finding, and a run-wide failure stops later downloads. [source: agent] (2026-12-13T03:00:56Z)
- Scope Lock (cross-session continuity): Summaries live in memory only, so a rerun repeats the downloads. [source: agent] (2026-12-13T03:00:56Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-13T03:00:56Z)
- Design confirmed: agent (2026-12-13T03:00:56Z)
- Complete: P0 (2026-12-13T03:00:56Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:00:56Z` |
| End | `2026-12-13T03:01:53Z` |
| Wall clock | `0` |
| Wall clock (s) | `57` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `4` |
| Notes | `none` |
- Consistency check clean. 3 requirements, 4 NFRs, 5 risks, ADR-0021 proposed. (2026-12-13T03:01:53Z)
- Complete: P1 (2026-12-13T03:01:53Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:01:53Z` |
| End | `2026-12-13T03:10:35Z` |
| Wall clock | `8` |
| Wall clock (s) | `522` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `4` |
| Notes | `none` |
- RED: U1 (code, 2026-12-13T03:02:35Z)
- GREEN: U1 (code, 2026-12-13T03:03:07Z)
- Done: U1 (code, inline, high, 2026-12-13T03:03:07Z)
- RED: U2 (code, 2026-12-13T03:04:11Z)
- GREEN: U2 (code, 2026-12-13T03:04:23Z)
- Done: U2 (code, inline, high, 2026-12-13T03:04:23Z)
- RED: U3 (code, 2026-12-13T03:05:14Z)
- GREEN: U3 (code, 2026-12-13T03:05:28Z)
- Done: U3 (code, inline, high, 2026-12-13T03:05:28Z)
- RED: U4 (docs, 2026-12-13T03:07:37Z)
- GREEN: U4 (docs, 2026-12-13T03:07:38Z)
- Done: U4 (docs, inline, none, 2026-12-13T03:07:38Z)
- Rework: REQ-048 (U1): review found minified imports, global fetch and eval, template specifiers, and duplicate entries missed or double-counted (2026-12-13T03:09:01Z)
- Rework: REQ-049 (U2): review found a code file over the scan cap reads as no capabilities, so the next release falsely adds them (2026-12-13T03:09:01Z)
- Rework fixed: 9 review tests green, suite 1023 of 1023. Method definitions named fetch or eval stay a known false positive. (2026-12-13T03:10:13Z)
- Live probe: 553 versions, 228 tarballs, 0 Authorization headers, 0 capability findings, decisions 501 allow, 50 warn, 2 block with and without the check. The check adds 20 seconds. (2026-12-13T03:10:35Z)
- Complete: P2 (2026-12-13T03:10:35Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:10:35Z` |
| End | `2026-12-13T03:12:47Z` |
| Wall clock | `2` |
| Wall clock (s) | `132` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Clean clone: 1023 of 1023 pass, baseline check exit 0, no new failing suite. (2026-12-13T03:10:40Z)
- Docs edit pass: a subagent made 8 changes in 4 docs in 2 cycles. prose-check exit 0, docs-check exit 0. (2026-12-13T03:12:46Z)
- Accepted: 7 of 7 criteria verified, 0 critical or high findings. (2026-12-13T03:12:47Z)
- Complete: P3 (2026-12-13T03:12:47Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:12:47Z` |
| End | `2026-12-13T03:14:43Z` |
| Wall clock | `1` |
| Wall clock (s) | `116` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2 (2026-12-13T03:13:10Z)
- Complete: P4 (2026-12-13T03:13:10Z)

- P4 closed: 2026-12-13T03:14:43Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `16` |
| Total wall clock (s) | `967` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `3` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 10s (run 49060446508, 2026-12-13T03:15:16Z)
- Merged: PR #15 (2026-12-13T03:14:43Z)
