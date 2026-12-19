---
title: "Build Log - 0000092-pypi-registry-identity"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000092-pypi-registry-identity

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000092-pypi-registry-identity` |
| Pipeline start | `2026-12-19T11:46:01Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-19T11:46:01Z` |
| End | `2026-12-19T11:49:05Z` |
| Wall clock | `3` |
| Wall clock (s) | `184` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog: 0000090 pulled into the brief. 0000091 left for row 0000093. (2026-12-19T11:48:10Z)
- Track: full (new client and new check behaviour) (2026-12-19T11:48:19Z)
- P0 exchange (problem): Q: what does the row fix? / A: 0 of 5 PyPI corpus records caught, as PyPI sits outside IDENTITY_ECOSYSTEMS (ADR-0085, backlog 0000090) (2026-12-19T11:48:19Z)
- P0 exchange (acceptance): Q: what blocks? / A: a 404 project or an unlisted version blocks at 80, as npm does under ADR-0015 (2026-12-19T11:48:19Z)
- P0 exchange (scope): Q: compare PyPI digests? / A: no. A lock pins many wheels per version. Out of scope (2026-12-19T11:48:19Z)
- P0 exchange (private index): Q: what of a private name with no PyPI project? / A: block when resolved is null or a PyPI host. Other hosts and git get info. ADR records it (2026-12-19T11:48:19Z)
- P0 exchange (version): Q: bump? / A: minor, 0.69.0 to 0.70.0 (2026-12-19T11:48:19Z)
- Scope Lock (happy): a pinned removed PyPI package blocks at 80 points [source: agent] (2026-12-19T11:48:19Z)
- Scope Lock (first-run): no state persists, so each run reads PyPI afresh [source: agent] (2026-12-19T11:48:19Z)
- Scope Lock (error): a failed PyPI read gives an info finding and no block [source: agent] (2026-12-19T11:48:19Z)
- Scope Lock (continuity): each run writes its own report files [source: agent] (2026-12-19T11:48:19Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-19T11:48:19Z)
- Run speed: standard (2026-12-19T11:48:19Z) (2026-12-19T11:48:19Z)
- Design confirmed: agent (2026-12-19T11:48:53Z)
- Complete: P0 (2026-12-19T11:49:05Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-19T11:49:05Z` |
| End | `2026-12-19T11:50:27Z` |
| Wall clock | `1` |
| Wall clock (s) | `82` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-19T11:50:27Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-19T11:50:27Z` |
| End | `2026-12-19T11:54:23Z` |
| Wall clock | `3` |
| Wall clock (s) | `236` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-19T11:50:47Z)
- GREEN: U1 (2026-12-19T11:51:11Z)
- Done: U1 (content, inline, none, 2026-12-19T11:51:11Z)
- Tests run: REQ-152, REQ-153: pypi-registry-identity.test.mjs, registry-identity.test.mjs (2026-12-19T11:51:11Z)
- RED: U2 (2026-12-19T11:51:35Z)
- GREEN: U2 (2026-12-19T11:52:08Z)
- Done: U2 (content, inline, none, 2026-12-19T11:52:08Z)
- Tests run: REQ-152: pypi-registry-identity.test.mjs, registry-identity.test.mjs, ecosystems.test.mjs, scan.test.mjs (2026-12-19T11:52:08Z)
- Tests run: REQ-152 AC-3: live audit.mjs, 15 caught, 0 missed, PyPI 5 of 5. Live requests, Django, six: no finding (2026-12-19T11:52:18Z)
- RED: U3 (2026-12-19T11:52:36Z)
- Rework: REQ-152 (U2): --allow-package never accepts a block, so --no-public-lookup now skips PyPI records with no resolved URL (2026-12-19T11:52:52Z)
- Tests run: REQ-152: pypi-registry-identity.test.mjs, registry-identity.test.mjs, scan.test.mjs (2026-12-19T11:53:06Z)
- Deviation: design R-216 named --allow-package, which never accepts a block. Design, risk register, and ADR-0087 now name --no-public-lookup (2026-12-19T11:53:22Z)
- Deviation: PR #82 emptied docs/architecture-overview.md. Restored from its parent commit and updated for ADR-0087 (2026-12-19T11:54:02Z)
- GREEN: U3 (2026-12-19T11:54:11Z)
- Done: U3 (content, inline, none, 2026-12-19T11:54:11Z)
- Tests run: full suite: 1599 passed, 0 failed (2026-12-19T11:54:20Z)
- Complete: P2 (2026-12-19T11:54:23Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-19T11:54:23Z` |
| End | `2026-12-19T11:55:42Z` |
| Wall clock | `1` |
| Wall clock (s) | `79` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Tests run: clean clone full suite: 1599 passed, 0 failed (2026-12-19T11:55:40Z)
- Docs edit pass: inline, 1 cycle, prose-check exit 0 (2026-12-19T11:55:40Z)
- Complete: P3 (2026-12-19T11:55:42Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-19T11:55:42Z` |
| End | `2026-12-19T11:57:30Z` |
| Wall clock | `1` |
| Wall clock (s) | `108` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1 (2026-12-19T11:56:00Z)
- Complete: P4 (2026-12-19T11:56:00Z)

- P4 closed: 2026-12-19T11:57:30Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `11` |
| Total wall clock (s) | `689` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 36s (run 50484366619, 2026-12-19T11:57:53Z)
- Merged: PR #83 (2026-12-19T11:57:30Z)
