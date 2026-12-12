---
title: "Build Log - 0000005-name-traps"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000005-name-traps

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000005-name-traps` |
| Pipeline start | `2026-12-12T14:53:51Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:53:51Z` |
| End | `2026-12-12T14:55:49Z` |
| Wall clock | `1` |
| Wall clock (s) | `118` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Baseline: clean-clone npm test, 676 passed, 0 failed (2026-12-12T14:55:31Z)
- Backlog 0000013: left. Lockfile v1 support does not serve this row. (2026-12-12T14:55:31Z)
- Backlog 0000030: left. Shrinkwrap lockfiles do not serve this row. (2026-12-12T14:55:31Z)
- Backlog 0000031: left. A fail-closed empty scan does not serve this row. (2026-12-12T14:55:31Z)
- Backlog 0000032: left. Workspace direct dependencies do not serve this row. (2026-12-12T14:55:31Z)
- P0 exchange (problem): Q: What must this row add? / A: A typosquat rule against popular names, and a dependency confusion rule for private names. Source: north-star area 1 and roadmap row 10. (2026-12-12T14:55:31Z)
- P0 exchange (source): Q: Where do popular names come from? / A: The npm-high-impact list on GitHub, read as text once per run. The downloads API is not on the network. Source: north-star tip to reuse data sources. (2026-12-12T14:55:31Z)
- P0 exchange (typosquat): Q: What counts as a near miss? / A: One edit, a swap included, or the same name without separators, from a top-5,000 name. Names on the full list never warn. Source: good practice. (2026-12-12T14:55:31Z)
- P0 exchange (confusion): Q: What counts as dependency confusion? / A: An other-host entry whose public twin lacks its version or hash. A twin with the same hash is a mirror. Source: north-star area 1. (2026-12-12T14:55:31Z)
- P0 exchange (privacy): Q: May private names reach the public registry? / A: Yes by default, as the check needs it. The --no-public-lookup flag stops it. ADR-0016 records the change from ADR-0015. Source: good practice. (2026-12-12T14:55:31Z)
- P0 exchange (policy): Q: How do the rules score? / A: Each trap warns with 40 points. A failure gives an info finding. Source: north-star allow, warn, or block rule. (2026-12-12T14:55:31Z)
- P0 exchange (decomposition): Q: Does the row fit 8 points? / A: List client S, typosquat rules S, confusion rules S, wiring and CLI flag M: 5 points. Source: releaseSize medium. (2026-12-12T14:55:31Z)
- P0 exchange (version): Q: Which version? / A: 0.5.0, a minor bump from 0.4.0. Source: run-start output. (2026-12-12T14:55:31Z)
- Scope Lock (happy path): The scan downloads the list once and compares each name. Near misses and public twins warn. [source: agent] (2026-12-12T14:55:31Z)
- Scope Lock (first-run path): The caches start empty in each run and need no stored state. [source: agent] (2026-12-12T14:55:31Z)
- Scope Lock (error path): A list failure adds an info finding per package version, and the scan goes on. [source: agent] (2026-12-12T14:55:31Z)
- Scope Lock (cross-session continuity): The list lives in memory only, so a rerun repeats the download. [source: agent] (2026-12-12T14:55:31Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-12T14:55:31Z)
- Design confirmed: agent (2026-12-12T14:55:31Z)
- Run speed: standard (2026-12-12T14:55:31Z)
- Complete: P0 (2026-12-12T14:55:49Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:55:49Z` |
| End | `2026-12-12T14:57:12Z` |
| Wall clock | `1` |
| Wall clock (s) | `83` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Consistency check: clean on the first run (2026-12-12T14:57:12Z)
- Complete: P1 (2026-12-12T14:57:12Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:57:12Z` |
| End | `2026-12-12T15:05:10Z` |
| Wall clock | `7` |
| Wall clock (s) | `478` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `3` |
| MCP calls | `0` |
| Parallel task batches | `2` |
| Notes | `none` |
- RED: U1 (code, 2026-12-12T14:59:47Z)
- GREEN: U1 (code, 2026-12-12T14:59:48Z)
- Done: U1 (code, primary, high, 2026-12-12T14:59:48Z)
- RED: U2 (code, 2026-12-12T15:00:39Z)
- GREEN: U2 (code, 2026-12-12T15:00:40Z)
- Done: U2 (code, primary, high, 2026-12-12T15:00:40Z)
- RED: U3 (code, 2026-12-12T15:01:02Z)
- GREEN: U3 (code, 2026-12-12T15:01:03Z)
- Done: U3 (code, primary, high, 2026-12-12T15:01:03Z)
- Docs: the check sections moved from usage.md to docs/checks.md, as usage.md passed its 1300-word limit. Usage limit set to 900. (2026-12-12T15:02:04Z)
- RED: U4 (docs, 2026-12-12T15:02:05Z)
- GREEN: U4 (docs, 2026-12-12T15:02:06Z)
- Done: U4 (docs, inline, none, 2026-12-12T15:02:06Z)
- RED: R1 (code, 2026-12-12T15:04:39Z)
- Review: a fresh-context subagent found 3 defects and 2 wording gaps. Each defect got a failing test, then a fix. (2026-12-12T15:05:04Z)
- Rework: REQ-032 (U3): a failed public lookup of a private name stopped identity lookups in later repos, so it gets its own client (2026-12-12T15:05:04Z)
- Rework: REQ-031 (U2): an extra lockfile digest passed as a mirror, so every digest must match (2026-12-12T15:05:04Z)
- GREEN: R1 (code, 2026-12-12T15:05:04Z)
- Done: R1 (code, inline, high, 2026-12-12T15:05:04Z)
- Self-corrections: 2 (REQ-032 shared failure state, REQ-031 extra digest) (2026-12-12T15:05:10Z)
- Complete: P2 (2026-12-12T15:05:10Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:05:10Z` |
| End | `2026-12-12T15:07:47Z` |
| Wall clock | `2` |
| Wall clock (s) | `157` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Docs edit pass: 9 docs, 15 changes, 1 cycle, prose-check exit 0. (2026-12-12T15:07:47Z)
- Complete: P3 (2026-12-12T15:07:47Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:07:47Z` |
| End | `2026-12-12T15:09:27Z` |
| Wall clock | `1` |
| Wall clock (s) | `100` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2 (2026-12-12T15:08:02Z)
- Complete: P4 (2026-12-12T15:08:02Z)

- P4 closed: 2026-12-12T15:09:27Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `15` |
| Total wall clock (s) | `936` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `4` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 10s (run 48989605349, 2026-12-12T15:10:00Z)
- Merged: PR #10 (2026-12-12T15:09:27Z)
