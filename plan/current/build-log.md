---
title: "Build Log - 0000093-young-npm-malware-block"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000093-young-npm-malware-block

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000093-young-npm-malware-block` |
| Pipeline start | `2026-12-19T11:58:02Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-19T11:58:02Z` |
| End | `2026-12-19T12:02:30Z` |
| Wall clock | `4` |
| Wall clock (s) | `268` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog: 0000091 pulled into the brief. (2026-12-19T12:01:53Z)
- Track: full (new block rule that changes scan policy) (2026-12-19T12:02:05Z)
- P0 exchange (problem): Q: what does the row fix? / A: 4 npm corpus packages warn only without their advisory (backlog 0000091) (2026-12-19T12:02:05Z)
- P0 exchange (rule): Q: which signals block? / A: young package, young version, and 1 maintainer match 56 study packages with 1 malware. Adding an install script gives 5 with 1 malware. Pick the narrower rule (2026-12-19T12:02:05Z)
- P0 exchange (scope): Q: catch stonebrook-amber? / A: no narrow signal, so out of scope with a backlog entry (2026-12-19T12:02:05Z)
- P0 exchange (version): Q: bump? / A: minor, 0.70.0 to 0.71.0 (2026-12-19T12:02:05Z)
- Scope Lock (happy): a young single-maintainer npm package with an install script blocks at 80 [source: agent] (2026-12-19T12:02:05Z)
- Scope Lock (first-run): no state persists, so each run reads the packument afresh or from cache [source: agent] (2026-12-19T12:02:05Z)
- Scope Lock (error): a failed packument read gives the existing info finding [source: agent] (2026-12-19T12:02:05Z)
- Scope Lock (continuity): each run writes its own report files [source: agent] (2026-12-19T12:02:05Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-19T12:02:05Z)
- Run speed: standard (2026-12-19T12:02:05Z) (2026-12-19T12:02:05Z)
- Design confirmed: agent (2026-12-19T12:02:28Z)
- Complete: P0 (2026-12-19T12:02:30Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-19T12:02:30Z` |
| End | `2026-12-19T12:03:53Z` |
| Wall clock | `1` |
| Wall clock (s) | `83` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-19T12:03:53Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-19T12:03:53Z` |
| End | `2026-12-19T12:23:40Z` |
| Wall clock | `19` |
| Wall clock (s) | `1187` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-19T12:04:03Z)
- GREEN: U1 (2026-12-19T12:04:17Z)
- Done: U1 (content, inline, none, 2026-12-19T12:04:17Z)
- Tests run: REQ-154: young-npm-malware.test.mjs, registry-identity.test.mjs, scan.test.mjs, registry.test.mjs (2026-12-19T12:04:17Z)
- RED: U2 (2026-12-19T12:04:41Z)
- GREEN: U2 (2026-12-19T12:22:03Z)
- Done: U2 (content, inline, none, 2026-12-19T12:22:03Z)
- Rework: REQ-154 (U2): npm search rejects 1-letter terms and limits its rate, so the script paces calls and retries on 429 (2026-12-19T12:22:03Z)
- Deviation: the paced study read 7521 packages. ADR-0088, the design, and the risk register now cite 17 of 412 (2026-12-19T12:22:03Z)
- Tests run: REQ-154: live young-study.mjs, 17 of 412 young single-maintainer packages, 1 MAL (2026-12-19T12:22:03Z)
- Tests run: REQ-154 AC-3: live audit.mjs, 15 caught, @ntzckofficial/baileys and @itsliam/cielle block. @jetavie404/baileys 2.0.12 is 7.4 days old today and warns. With the scan time 3 days after publish it gets the young malware block (2026-12-19T12:22:49Z)
- Tests run: REQ-154 AC-3: live audit.mjs, 15 caught. 2 scoped packages block. @jetavie404/baileys is 7.4 days old and warns. Shifted 3 days after publish, it blocks (2026-12-19T12:22:54Z)
- RED: U3 (2026-12-19T12:23:03Z)
- GREEN: U3 (2026-12-19T12:23:25Z)
- Done: U3 (content, inline, none, 2026-12-19T12:23:26Z)
- Tests run: full suite: 1606 passed, 0 failed (2026-12-19T12:23:37Z)
- Complete: P2 (2026-12-19T12:23:40Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-19T12:23:40Z` |
| End | `2026-12-19T12:24:30Z` |
| Wall clock | `0` |
| Wall clock (s) | `50` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Tests run: clean clone full suite: 1606 passed, 0 failed (2026-12-19T12:24:27Z)
- Docs edit pass: inline, 1 cycle, prose-check exit 0 (2026-12-19T12:24:27Z)
- Complete: P3 (2026-12-19T12:24:30Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-19T12:24:30Z` |
| End | `2026-12-19T12:24:47Z` |
| Wall clock | `0` |
| Wall clock (s) | `17` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (2026-12-19T12:24:47Z)
- Complete: P4 (2026-12-19T12:24:47Z)

---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `26` |
| Total wall clock (s) | `1605` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
