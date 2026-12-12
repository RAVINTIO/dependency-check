---
title: "Build Log - 0000002-known-vulnerabilities"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000002-known-vulnerabilities

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000002-known-vulnerabilities` |
| Pipeline start | `2026-12-12T02:51:44Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:51:44Z` |
| End | `pending` |
| Wall clock | `pending` |
| Wall clock (s) | `pending` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: clean-clone npm test, 83 passed, 0 failed (2026-12-12T02:51:51Z)
- Backlog 0000013: left. Lockfile v1 support does not serve this row. (2026-12-12T02:52:22Z)
- Backlog 0000015: left. Report file mode does not serve this row. (2026-12-12T02:52:22Z)
- Backlog 0000017: left. The lockfile body cap does not serve this row. (2026-12-12T02:52:22Z)
