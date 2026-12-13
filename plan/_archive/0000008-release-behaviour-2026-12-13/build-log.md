---
title: "Build Log - 0000008-release-behaviour"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000008-release-behaviour

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000008-release-behaviour` |
| Pipeline start | `2026-12-13T02:46:42Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-13T02:46:42Z` |
| End | `2026-12-13T02:48:45Z` |
| Wall clock | `2` |
| Wall clock (s) | `123` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- P0 exchange (problem): Q: What must this row add? / A: Compare each version with its previous release. Source: north-star area 4. (2026-12-13T02:48:41Z)
- P0 exchange (source): Q: Where does release data come from? / A: The packument the registry client already reads. No other host. Source: discovery. (2026-12-13T02:48:41Z)
- P0 exchange (noise): Q: Which signs may warn alone? / A: An added install script only. 0 of 594 sampled pairs added one. Source: sample. (2026-12-13T02:48:41Z)
- P0 exchange (publisher): Q: How does trusted publishing count? / A: GitHub Actions with provenance counts as known. Source: 8 of 17 sampled first-time publishers. (2026-12-13T02:48:41Z)
- P0 exchange (policy): Q: How does it score? / A: 40 for an added script, 10 each for changed script, new publisher, patch dependency, size jump. Source: ADR-0019. (2026-12-13T02:48:41Z)
- P0 exchange (previous): Q: Which release is previous? / A: The highest lower version, skipping prereleases for a stable version. Source: semver.mjs. (2026-12-13T02:48:41Z)
- P0 exchange (version): Q: Which version? / A: 0.9.0, a minor bump from 0.8.0. Source: run-start output. (2026-12-13T02:48:41Z)
- Scope Lock (happy path): A version that adds an install script warns, and weaker changes add 10 points each. [source: agent] (2026-12-13T02:48:41Z)
- Scope Lock (first-run path): The caches start empty in each run and need no stored state. [source: agent] (2026-12-13T02:48:41Z)
- Scope Lock (error path): A registry failure gives no finding here, as the registry identity check reports it. [source: agent] (2026-12-13T02:48:41Z)
- Scope Lock (cross-session continuity): Packuments live in memory only, so a rerun repeats the calls. [source: agent] (2026-12-13T02:48:41Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-13T02:48:41Z)
- Design confirmed: agent (2026-12-13T02:48:42Z)
- Complete: P0 (2026-12-13T02:48:45Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-13T02:48:45Z` |
| End | `2026-12-13T02:49:49Z` |
| Wall clock | `1` |
| Wall clock (s) | `64` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `3` |
| Notes | `none` |
- Consistency check clean. 3 requirements, 4 NFRs, 4 risks, ADR-0020 proposed. (2026-12-13T02:49:49Z)
- Complete: P1 (2026-12-13T02:49:49Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-13T02:49:49Z` |
| End | `2026-12-13T02:54:39Z` |
| Wall clock | `4` |
| Wall clock (s) | `290` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `3` |
| Notes | `none` |
- RED: U1 (code, 2026-12-13T02:50:20Z)
- GREEN: U1 (code, 2026-12-13T02:50:26Z)
- Done: U1 (code, inline, high, 2026-12-13T02:50:26Z)
- RED: U2 (code, 2026-12-13T02:51:39Z)
- GREEN: U2 (code, 2026-12-13T02:51:52Z)
- Done: U2 (code, inline, high, 2026-12-13T02:51:52Z)
- RED: U3 (code, 2026-12-13T02:51:58Z)
- GREEN: U3 (code, 2026-12-13T02:52:03Z)
- Done: U3 (code, inline, high, 2026-12-13T02:52:03Z)
- Rework: REQ-046 (U2): live scan found 10 old versions warning on stacked weak signs, so weak signs need a recent release (2026-12-13T02:53:55Z)
- RED: U4 (docs, 2026-12-13T02:54:25Z)
- GREEN: U4 (docs, 2026-12-13T02:54:26Z)
- Done: U4 (docs, inline, none, 2026-12-13T02:54:26Z)
- Rework: REQ-046 (U2): review nits fixed for equal publish times and leading zeros in the patch line (2026-12-13T02:54:38Z)
- Live probe: 553 versions, 4 release findings after the window, 0 warns on weak signs alone. (2026-12-13T02:54:38Z)
- Complete: P2 (2026-12-13T02:54:39Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-13T02:54:39Z` |
| End | `2026-12-13T02:56:44Z` |
| Wall clock | `2` |
| Wall clock (s) | `125` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: 8 docs reviewed, 11 changes in 2 cycles. prose-check and docs-check exit 0. (2026-12-13T02:56:44Z)
- Accepted: 7 of 7 brief criteria verified, 0 critical or high findings open. (2026-12-13T02:56:44Z)
- Complete: P3 (2026-12-13T02:56:44Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-13T02:56:44Z` |
| End | `2026-12-13T02:57:53Z` |
| Wall clock | `1` |
| Wall clock (s) | `69` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2. Weak signs got a 365-day window after a live scan, and 2 review nits fixed. (2026-12-13T02:56:44Z)
- Complete: P4 (2026-12-13T02:56:44Z)

- P4 closed: 2026-12-13T02:57:53Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `11` |
| Total wall clock (s) | `671` |
| Total agents spawned | `3` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `3` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 11s (run 49058999985, 2026-12-13T02:58:27Z)
- Merged: PR #14 (2026-12-13T02:57:53Z)
