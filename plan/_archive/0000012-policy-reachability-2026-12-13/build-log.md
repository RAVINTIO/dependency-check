---
title: "Build Log - 0000012-policy-reachability"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000012-policy-reachability

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000012-policy-reachability` |
| Pipeline start | `2026-12-13T03:55:33Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:55:33Z` |
| End | `2026-12-13T03:58:54Z` |
| Wall clock | `3` |
| Wall clock (s) | `201` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- P0 exchange (problem): Q: What must this row add? / A: An allowlist, unused-dependency flags, transitive scoring, and reachability. Source: north-star areas 2 and 7. (2026-12-13T03:58:40Z)
- P0 exchange (reachability): Q: Can the scan judge function-level reachability? / A: No. OSV npm records carry no function data, so the dev flag and imports stand in. Source: discovery probe. (2026-12-13T03:58:40Z)
- P0 exchange (weight): Q: How does reachability change a score? / A: An advisory warn on a dev-only package carries half its points. Blocks stay. Source: ADR-0012 and good practice. (2026-12-13T03:58:40Z)
- P0 exchange (imports): Q: Where does source come from? / A: The --path folder, or the GitHub archive of the default branch. Source: north star and discovery. (2026-12-13T03:58:40Z)
- P0 exchange (unused): Q: Which packages get the unused rule? / A: Direct runtime dependencies only, at 10 points. Dev and @types packages skip it. Source: ADR-0019. (2026-12-13T03:58:40Z)
- P0 exchange (allowlist): Q: What does an allowlist entry do? / A: It sets allow with an info finding, unless a finding blocks. Source: good practice. (2026-12-13T03:58:40Z)
- P0 exchange (depth): Q: Does transitive scoring need work? / A: No. The scan scores every lockfile entry and reports its depth. Source: discovery. (2026-12-13T03:58:40Z)
- P0 exchange (schema): Q: Does the report change? / A: Repo entries gain importScan, an additive change. Source: hard limit 3. (2026-12-13T03:58:41Z)
- P0 exchange (version): Q: Which version? / A: 0.13.0, a minor bump from 0.12.0. Source: run-start output. (2026-12-13T03:58:41Z)
- Scope Lock (happy path): An unimported runtime dependency gets 10 points, and an allowed package decides allow. [source: agent] (2026-12-13T03:58:41Z)
- Scope Lock (first-run path): No state persists, so each run reads the source afresh. [source: agent] (2026-12-13T03:58:41Z)
- Scope Lock (error path): An oversized archive records the skip, and no package gets an unused finding. [source: agent] (2026-12-13T03:58:41Z)
- Scope Lock (cross-session continuity): Each run writes its own report files and never replaces an older one. [source: agent] (2026-12-13T03:58:41Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-13T03:58:41Z)
- Design confirmed: agent (2026-12-13T03:58:41Z)
- Complete: P0 (2026-12-13T03:58:54Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:58:54Z` |
| End | `2026-12-13T12:13:45Z` |
| Wall clock | `494` |
| Wall clock (s) | `29691` |
| Model tier | primary |
| Skills loaded | ravintio-north-star,ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean. Baseline: 1121 passed, 0 failed (2026-12-13T12:13:45Z)
- Complete: P1 (2026-12-13T12:13:45Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-13T12:13:45Z` |
| End | `2026-12-13T12:25:50Z` |
| Wall clock | `12` |
| Wall clock (s) | `725` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- RED: U1 (code, 2026-12-13T12:14:37Z)
- Test fix: the gzip archive test double-zipped a fixture that packTarball already zips (U1) (2026-12-13T12:15:51Z)
- GREEN: U1 (code, 2026-12-13T12:15:51Z)
- Done: U1 (code, inline, high, 2026-12-13T12:15:51Z)
- RED: U2 (code, 2026-12-13T12:16:38Z)
- Test fix: the malware case needs a MAL- id, as a severity label never marks malware (U2) (2026-12-13T12:17:06Z)
- GREEN: U2 (code, 2026-12-13T12:17:06Z)
- Done: U2 (code, inline, high, 2026-12-13T12:17:06Z)
- RED: U3 (code, 2026-12-13T12:18:00Z)
- Deviation: a read with 0 source files counts as skipped, as a lockfile-only folder flagged every runtime dependency (U3) (2026-12-13T12:19:14Z)
- Test change: 5 call-count assertions gain 1 archive request per GitHub repo (U3) (2026-12-13T12:19:14Z)
- GREEN: U3 (code, 2026-12-13T12:19:15Z)
- Done: U3 (code, inline, high, 2026-12-13T12:19:15Z)
- RED: U4 (docs, 2026-12-13T12:20:31Z)
- GREEN: U4 (docs, 2026-12-13T12:20:32Z)
- Done: U4 (docs, inline, none, 2026-12-13T12:20:32Z)
- Rework: REQ-057 (U1): the import regex ran in quadratic time on a hostile file (2026-12-13T12:25:33Z) (2026-12-13T12:25:33Z)
- Rework: REQ-057 (U1): a quoted comment in an import list, a second import() argument, and a shebang bin script read as unused (2026-12-13T12:25:33Z) (2026-12-13T12:25:33Z)
- Review: 4 confirmed defects fixed. Known limits: files over 1 MB and plugin names in config files stay unread (2026-12-13T12:25:33Z)
- Complete: P2 (2026-12-13T12:25:50Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-13T12:25:50Z` |
| End | `2026-12-13T12:27:42Z` |
| Wall clock | `1` |
| Wall clock (s) | `112` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Clean clone: 1183 of 1183 pass. Baseline check: no new failing suite (2026-12-13T12:26:07Z)
- Docs edit pass: 16 edits in 7 files over 2 cycles. prose-check exits 0 (2026-12-13T12:27:30Z)
- Complete: P3 (2026-12-13T12:27:42Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-13T12:27:42Z` |
| End | `2026-12-13T12:29:29Z` |
| Wall clock | `1` |
| Wall clock (s) | `107` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 4 (2026-12-13T12:27:54Z)
- Complete: P4 (2026-12-13T12:27:54Z)

- P4 closed: 2026-12-13T12:29:29Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `513` |
| Total wall clock (s) | `30836` |
| Total agents spawned | `3` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `3` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `4` |
| Phases skipped | `none` |
- CI duration: 47s (run 49109550843, 2026-12-13T12:30:03Z)
- Merged: PR #18 (2026-12-13T12:29:29Z)
