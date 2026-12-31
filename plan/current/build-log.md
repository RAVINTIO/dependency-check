---
title: "Build Log - 0000123-pypi-content"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000123-pypi-content

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000123-pypi-content` |
| Pipeline start | `2026-12-31T07:34:14Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `fast` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-31T07:34:14Z` |
| End | `pending` |
| Wall clock | `pending` |
| Wall clock (s) | `pending` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: clean-clone npm test at the PR 112 head, whose code main holds, 2317 passed, 0 failed. (2026-12-31T07:34:21Z)

- Scope Lock (happy): a 3-day-old PyPI package whose `setup.py` pipes `curl` to `sh` blocks [source: agent]
- Scope Lock (first-run): no setup changes, the check reads the release files on the first scan [source: agent]
- Scope Lock (error): a failed download or a hash mismatch gives an info finding and no block [source: agent]
- Scope Lock (continuity): the docs and ADR-0106 record the rules and their scores [source: agent]
- Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-31T07:35:52Z)
- Run speed: fast (2026-12-31T07:35:52Z)
