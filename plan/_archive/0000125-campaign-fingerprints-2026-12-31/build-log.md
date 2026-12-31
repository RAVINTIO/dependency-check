---
title: "Build Log - 0000125-campaign-fingerprints"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000125-campaign-fingerprints

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000125-campaign-fingerprints` |
| Pipeline start | `2026-12-31T07:50:57Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `fast` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:50:57Z` |
| End | `2026-12-31T07:52:51Z` |
| Wall clock | `1` |
| Wall clock (s) | `114` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: clean-clone npm test at the batch 3 merge code, 2340 passed, 0 failed. (2026-12-31T07:52:16Z)
- Scope Lock (happy): a 2-day-old npm copy of the seeded redirect file under a new name and host blocks [source: agent]
- Scope Lock (first-run): no setup changes, the seed list ships with the scanner [source: agent]
- Scope Lock (error): a failed tarball read gives an info finding and no block [source: agent]
- Scope Lock (continuity): the docs and ADR-0108 record the rule and its score [source: agent]
- Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-31T07:52:22Z)
- Run speed: fast (2026-12-31T07:52:31Z)
- Complete: P0 (2026-12-31T07:52:51Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:52:51Z` |
| End | `2026-12-31T07:53:23Z` |
| Wall clock | `0` |
| Wall clock (s) | `32` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-31T07:53:23Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:53:23Z` |
| End | `2026-12-31T07:57:09Z` |
| Wall clock | `3` |
| Wall clock (s) | `226` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-31T07:54:42Z)
- GREEN: U1 (2026-12-31T07:55:48Z)
- Rework: REQ-188 (U1): young-redirect and tarball tests expected fewer tarball calls and no campaignFiles field (2026-12-31T07:55:48Z)
- Tests run: REQ-188: campaign-fingerprints, tarball, young-redirect, young-npm-malware, registry-identity, benchmark, corpus-audit, obfuscated-install, exfiltration, mutation-registry-identity (2026-12-31T07:55:48Z)
- Done: U1 (code, inline, medium, 2026-12-31T07:55:48Z)
- RED: U2 (2026-12-31T07:55:59Z)
- GREEN: U2 (2026-12-31T07:56:57Z)
- Done: U2 (content, inline, low, 2026-12-31T07:56:57Z)
- Tests run: full suite: 2352 passed, 0 failed (2026-12-31T07:57:09Z)
- Complete: P2 (2026-12-31T07:57:09Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:57:09Z` |
| End | `2026-12-31T08:00:08Z` |
| Wall clock | `2` |
| Wall clock (s) | `179` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Rework: REQ-188 (U1): a live sweep matched 41 of 50 siblings, so the seed list gains a third live shape (2026-12-31T07:58:18Z)
- Docs edit pass: subagent (51 added lines), 2 cycles, 1 edit, prose-check exit 0 (2026-12-31T08:00:08Z)
- Complete: P3 (2026-12-31T08:00:08Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-31T08:00:09Z` |
| End | `2026-12-31T08:00:21Z` |
| Wall clock | `0` |
| Wall clock (s) | `12` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2 (2026-12-31T08:00:21Z)
- Complete: P4 (2026-12-31T08:00:21Z)

---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `9` |
| Total wall clock (s) | `564` |
| Total agents spawned | `1` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `1` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
