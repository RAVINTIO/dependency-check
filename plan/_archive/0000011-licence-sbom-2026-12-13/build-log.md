---
title: "Build Log - 0000011-licence-sbom"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000011-licence-sbom

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000011-licence-sbom` |
| Pipeline start | `2026-12-13T03:34:55Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:34:55Z` |
| End | `2026-12-13T03:36:58Z` |
| Wall clock | `2` |
| Wall clock (s) | `123` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- P0 exchange (problem): Q: What must this row add? / A: Licence checks against an approved list and a release change, plus a CycloneDX SBOM per repo. Source: north-star area 6. (2026-12-13T03:36:58Z)
- P0 exchange (source): Q: Where do licences come from? / A: The lockfile license field, with the packument as a fallback and for the previous release. Source: discovery. (2026-12-13T03:36:58Z)
- P0 exchange (policy): Q: Which licences pass by default? / A: Permissive ones. Weak copyleft gets 10 points, others 20. Source: good practice. (2026-12-13T03:36:58Z)
- P0 exchange (state): Q: What stands in for the last approved version? / A: The previous release, as the scanner keeps no state. Source: ADR-0020. (2026-12-13T03:36:58Z)
- P0 exchange (sbom): Q: Which SBOM format? / A: CycloneDX 1.5 JSON, as the roadmap row names. Source: roadmap. (2026-12-13T03:36:58Z)
- P0 exchange (schema): Q: Does the report change? / A: Package entries gain license and integrity, an additive change. Source: hard limit 3. (2026-12-13T03:36:58Z)
- P0 exchange (version): Q: Which version? / A: 0.12.0, a minor bump from 0.11.0. Source: run-start output. (2026-12-13T03:36:58Z)
- Scope Lock (happy path): A GPL package warns, and the output folder holds one SBOM per repo. [source: agent] (2026-12-13T03:36:58Z)
- Scope Lock (first-run path): No state persists, so the previous release stands in for the last approved version. [source: agent] (2026-12-13T03:36:58Z)
- Scope Lock (error path): An expression that does not parse gets points, and the SBOM keeps the raw text as a name. [source: agent] (2026-12-13T03:36:58Z)
- Scope Lock (cross-session continuity): Each run writes its own SBOM files and never replaces an older one. [source: agent] (2026-12-13T03:36:58Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-13T03:36:58Z)
- Design confirmed: agent (2026-12-13T03:36:58Z)
- Complete: P0 (2026-12-13T03:36:58Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:36:58Z` |
| End | `2026-12-13T03:38:19Z` |
| Wall clock | `1` |
| Wall clock (s) | `81` |
| Model tier | primary |
| Skills loaded | ravintio-north-star,ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-13T03:38:19Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:38:19Z` |
| End | `2026-12-13T03:50:35Z` |
| Wall clock | `12` |
| Wall clock (s) | `736` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Baseline: 1064 of 1064 pass at the merge of PR 16, 0 failures recorded. (2026-12-13T03:38:19Z)
- RED: U1 (code, 2026-12-13T03:39:15Z)
- GREEN: U1 (code, 2026-12-13T03:40:16Z)
- Done: U1 (code, inline, high, 2026-12-13T03:40:16Z)
- RED: U2 (code, 2026-12-13T03:40:51Z)
- GREEN: U2 (code, 2026-12-13T03:42:15Z)
- Done: U2 (code, inline, high, 2026-12-13T03:42:15Z)
- RED: U3 (code, 2026-12-13T03:43:51Z)
- Test change: 5 CLI and scan assertions filter out SBOM files and licence findings, which the default scan adds (U3) (2026-12-13T03:46:20Z)
- GREEN: U3 (code, 2026-12-13T03:46:20Z)
- Done: U3 (code, inline, high, 2026-12-13T03:46:20Z)
- RED: U4 (docs, 2026-12-13T03:48:10Z)
- GREEN: U4 (docs, 2026-12-13T03:48:11Z)
- Done: U4 (docs, inline, none, 2026-12-13T03:48:11Z)
- Rework: REQ-056 (U3): a failed SBOM write left files and hid the report paths (2026-12-13T03:49:54Z) (2026-12-13T03:49:54Z)
- Rework: REQ-056 (U3): the SBOM kept lower-case operators and repeated hashes (2026-12-13T03:49:54Z) (2026-12-13T03:49:54Z)
- Review: 1 confirmed defect and 2 SBOM nits fixed. Known limits: the report licence comes from the lockfile only, and legacy licence arrays read as none (2026-12-13T03:49:54Z)
- Complete: P2 (2026-12-13T03:50:35Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:50:35Z` |
| End | `2026-12-13T03:52:44Z` |
| Wall clock | `2` |
| Wall clock (s) | `129` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Clean clone: 1121 of 1121 pass. Baseline check: no new failing suite (2026-12-13T03:50:35Z)
- Docs edit pass: 10 edits in 3 files over 2 cycles. prose-check exits 0 (2026-12-13T03:52:28Z)
- Complete: P3 (2026-12-13T03:52:44Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-13T03:52:50Z` |
| End | `2026-12-13T03:54:47Z` |
| Wall clock | `1` |
| Wall clock (s) | `117` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3 (2026-12-13T03:53:02Z)
- Complete: P4 (2026-12-13T03:53:02Z)

- P4 closed: 2026-12-13T03:54:47Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `19` |
| Total wall clock (s) | `1192` |
| Total agents spawned | `3` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `3` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 10s (run 49063866652, 2026-12-13T03:55:22Z)
- Merged: PR #17 (2026-12-13T03:54:47Z)
