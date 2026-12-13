---
title: "Build Log - 0000033-source-diff"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000033-source-diff

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000033-source-diff` |
| Pipeline start | `2026-12-12T15:29:05Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:29:05Z` |
| End | `2026-12-12T15:31:21Z` |
| Wall clock | `2` |
| Wall clock (s) | `136` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- P0 exchange (problem): Q: What must this row add? / A: Flag tarball files absent from the source commit that verified provenance names. Source: north-star area 1. (2026-12-12T15:30:46Z)
- P0 exchange (scope): Q: Which versions get the diff? / A: Only versions whose provenance verifies with a GitHub signer, as only they name a trusted commit. Source: ADR-0017. (2026-12-12T15:30:46Z)
- P0 exchange (noise): Q: How does the diff skip build output? / A: It flags a missing file only beside source files, or at the root with a script extension. Source: prototype on 7 packages. (2026-12-12T15:30:46Z)
- P0 exchange (folder): Q: How does it find the package folder? / A: The repository directory, else the best file match, else the matching package.json name. Source: prototype. (2026-12-12T15:30:46Z)
- P0 exchange (policy): Q: How does it score? / A: Flagged files warn with 40 points, as the rule is a heuristic. Failures give info. Source: north-star allow, warn, or block rule. (2026-12-12T15:30:46Z)
- P0 exchange (cost): Q: May every scan download tarballs? / A: Yes by default, with a --no-source-diff flag to skip them. Source: good practice. (2026-12-12T15:30:46Z)
- P0 exchange (version): Q: Which version? / A: 0.7.0, a minor bump from 0.6.0. Source: run-start output. (2026-12-12T15:30:46Z)
- Scope Lock (happy path): For each verified version, the scan reads the tarball and the source tree once, and warns on files beside source. [source: agent] (2026-12-12T15:30:46Z)
- Scope Lock (first-run path): The caches start empty in each run and need no stored state. [source: agent] (2026-12-12T15:30:46Z)
- Scope Lock (error path): A failed download or tree call adds an info finding, and the scan goes on. [source: agent] (2026-12-12T15:30:46Z)
- Scope Lock (cross-session continuity): Tarballs and trees live in memory only, so a rerun repeats the calls. [source: agent] (2026-12-12T15:30:46Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-12T15:30:46Z)
- Design confirmed: agent (2026-12-12T15:31:20Z)
- Complete: P0 (2026-12-12T15:31:21Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:31:21Z` |
| End | `2026-12-12T15:32:40Z` |
| Wall clock | `1` |
| Wall clock (s) | `79` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Plan: REQ-037 to REQ-040, NFR-037 to NFR-040, R-047 to R-052, A-014, ADR-0018 proposed. consistency-check clean. (2026-12-12T15:32:40Z)
- Complete: P1 (2026-12-12T15:32:40Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:32:40Z` |
| End | `2026-12-12T15:48:17Z` |
| Wall clock | `15` |
| Wall clock (s) | `937` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `3` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Done: U2 (code, primary, high, 2026-12-12T15:35:11Z)
- RED: U3 (code, 2026-12-12T15:35:11Z)
- Done: U1 (code, primary, high, 2026-12-12T15:35:14Z)
- GREEN: U3 (code, 2026-12-12T15:36:31Z)
- Done: U3 (code, inline, high, 2026-12-12T15:36:31Z)
- RED: U4 (code, 2026-12-12T15:38:08Z)
- GREEN: U4 (code, 2026-12-12T15:38:51Z)
- Done: U4 (code, inline, high, 2026-12-12T15:38:51Z)
- RED: U5 (docs, 2026-12-12T15:39:37Z)
- GREEN: U5 (docs, 2026-12-12T15:39:38Z)
- Done: U5 (docs, inline, none, 2026-12-12T15:39:38Z)
- Deviation: the provenance rules moved to docs/provenance-checks.md, as docs/checks.md passed its 1,200-word limit. (2026-12-12T15:40:14Z)
- Rework: REQ-037 (U1): the reader now normalises paths, skips bad headers, reads type 7 and byte-length pax, and keys by digest. (2026-12-12T15:43:30Z)
- Rework: REQ-039 (U3): doc rules skip scripts, root scripts widen, and a declared folder needs a second sign. (2026-12-12T15:43:30Z)
- Rework: REQ-039 (U3): in-place TypeScript builds pass, name lookups stop at 20, and the gate hands slots to waiters. (2026-12-12T15:43:30Z)
- Rework: REQ-039 (U3): live probes flagged zod, esbuild, svelte, and lucide-react builds. A file now needs a same-extension source sibling. (2026-12-12T15:47:34Z)
- Rework: REQ-039 (U3): a weak folder match needs a name match, and scripts built from src TypeScript pass. (2026-12-12T15:47:34Z)
- Complete: P2 (2026-12-12T15:48:17Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:48:17Z` |
| End | `2026-12-12T15:51:44Z` |
| Wall clock | `3` |
| Wall clock (s) | `207` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: 11 changes in 1 cycle across 6 docs. prose-check and docs-check exit 0. (2026-12-12T15:51:20Z)
- Complete: P3 (2026-12-12T15:51:44Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:51:44Z` |
| End | `2026-12-13T01:41:29Z` |
| Wall clock | `589` |
| Wall clock (s) | `35385` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 5 (2026-12-12T15:52:10Z)
- Complete: P4 (2026-12-12T15:52:10Z)

- P4 closed: 2026-12-13T01:41:29Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `612` |
| Total wall clock (s) | `36744` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `3` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `5` |
| Phases skipped | `none` |
- CI duration: 15s (run 49052372205, 2026-12-13T01:42:10Z)
- Merged: PR #12 (2026-12-13T01:41:29Z)
