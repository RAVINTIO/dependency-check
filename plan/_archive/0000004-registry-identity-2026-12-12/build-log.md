---
title: "Build Log - 0000004-registry-identity"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000004-registry-identity

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000004-registry-identity` |
| Pipeline start | `2026-12-12T14:37:14Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:37:14Z` |
| End | `2026-12-12T14:39:47Z` |
| Wall clock | `2` |
| Wall clock (s) | `153` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Baseline: clean-clone npm test, 614 passed, 0 failed (2026-12-12T14:39:32Z)
- Backlog 0000013: left. Lockfile v1 support does not serve this row. (2026-12-12T14:39:32Z)
- Backlog 0000030: left. Shrinkwrap lockfiles do not serve this row. (2026-12-12T14:39:32Z)
- Backlog 0000031: left. A fail-closed empty scan does not serve this row. (2026-12-12T14:39:32Z)
- Backlog 0000032: left. Workspace direct dependencies do not serve this row. (2026-12-12T14:39:32Z)
- P0 exchange (problem): Q: What must this row add? / A: Each package version gets checked against the npm registry for existence, hash, tarball URL, and age. Source: north-star area 1 and roadmap row 9. (2026-12-12T14:39:32Z)
- P0 exchange (integrations): Q: Which source? / A: The full packument from registry.npmjs.org, which holds every version, its hashes, and its publish date. Source: north-star tip to reuse registry APIs. (2026-12-12T14:39:32Z)
- P0 exchange (calls): Q: How to keep the call count low? / A: One call per unique name per run, a run-wide cache, and at most 8 calls at once. Source: good practice and ADR-0010. (2026-12-12T14:39:32Z)
- P0 exchange (policy): Q: How does each signal score? / A: A missing package or version blocks with 80 points. A hash mismatch blocks with 100. A wrong tarball URL blocks with 80. A version under 7 days or a package under 30 days warns with 20. Source: north-star allow, warn, or block rule, ADR to follow. (2026-12-12T14:39:32Z)
- P0 exchange (skip): Q: Which entries skip the lookup? / A: Git, file:, link:, bundled, and other-registry entries. Each gets a 0-point info finding, so no private name leaks to the public registry. Source: ADR-0012 and good practice. (2026-12-12T14:39:32Z)
- P0 exchange (failure): Q: What if the registry fails? / A: The client stops after the first failure, and each affected package version gets a 0-point info finding. Source: ADR-0011. (2026-12-12T14:39:32Z)
- P0 exchange (data): Q: Does the report shape change? / A: No. Findings gain the check id registry-identity, so schemaVersion stays 1. Source: CLAUDE.md hard limit 3. (2026-12-12T14:39:32Z)
- P0 exchange (decomposition): Q: Does the row fit 8 points? / A: Registry client M, identity rules S, age rules S, scan wiring and test fakes M: 6 points. Source: releaseSize medium. (2026-12-12T14:39:32Z)
- P0 exchange (version): Q: Which version? / A: 0.4.0, a minor bump from 0.3.5. Source: run-start output. (2026-12-12T14:39:32Z)
- Scope Lock (happy path): The scan fetches each name once and checks each version. A forged or missing entry blocks, and a brand-new one warns. [source: agent] (2026-12-12T14:39:32Z)
- Scope Lock (first-run path): The cache starts empty in each run and needs no stored state. [source: agent] (2026-12-12T14:39:32Z)
- Scope Lock (error path): A registry failure adds an info finding per affected package version, and the scan goes on. [source: agent] (2026-12-12T14:39:32Z)
- Scope Lock (cross-session continuity): Registry data lives in memory only, so a rerun repeats the lookups. [source: agent] (2026-12-12T14:39:32Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-12T14:39:32Z)
- Design confirmed: agent (2026-12-12T14:39:32Z)
- Run speed: standard (2026-12-12T14:39:32Z)
- Complete: P0 (2026-12-12T14:39:47Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:39:47Z` |
| End | `2026-12-12T14:41:35Z` |
| Wall clock | `1` |
| Wall clock (s) | `108` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Consistency check: clean after 1 cycle that split 2 requirements to 3 criteria each (2026-12-12T14:41:34Z)
- Complete: P1 (2026-12-12T14:41:35Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:41:35Z` |
| End | `2026-12-12T14:49:24Z` |
| Wall clock | `7` |
| Wall clock (s) | `469` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `3` |
| MCP calls | `0` |
| Parallel task batches | `2` |
| Notes | `none` |
- RED: U1 (code, 2026-12-12T14:44:02Z)
- GREEN: U1 (code, 2026-12-12T14:44:03Z)
- Done: U1 (code, primary, high, 2026-12-12T14:44:03Z)
- RED: U2 (code, 2026-12-12T14:44:26Z)
- GREEN: U2 (code, 2026-12-12T14:44:27Z)
- Done: U2 (code, primary, high, 2026-12-12T14:44:27Z)
- RED: U3 (code, 2026-12-12T14:44:50Z)
- GREEN: U3 (code, 2026-12-12T14:44:51Z)
- Done: U3 (code, primary, high, 2026-12-12T14:44:51Z)
- RED: U4 (docs, 2026-12-12T14:45:43Z)
- GREEN: U4 (docs, 2026-12-12T14:45:44Z)
- Done: U4 (docs, inline, none, 2026-12-12T14:45:44Z)
- RED: R1 (code, 2026-12-12T14:48:17Z)
- Rework: REQ-026 (U2): an entry with no resolved URL leaked its name to the public registry, so it now skips (2026-12-12T14:49:17Z)
- Rework: REQ-025 (U1): a run-wide failure dropped answers fetched earlier, so cached names keep them (2026-12-12T14:49:17Z)
- Docs: usage.md word limit raised from 1200 to 1300 for the registry identity section (2026-12-12T14:49:17Z)
- GREEN: R1 (code, 2026-12-12T14:49:17Z)
- Done: R1 (code, inline, high, 2026-12-12T14:49:17Z)
- Review: a fresh-context subagent found 7 defects. Each got a failing test, then a fix. (2026-12-12T14:49:24Z)
- Self-corrections: 2 (REQ-025 cache after failure, REQ-026 no-URL leak) (2026-12-12T14:49:24Z)
- Complete: P2 (2026-12-12T14:49:24Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:49:24Z` |
| End | `2026-12-12T14:51:58Z` |
| Wall clock | `2` |
| Wall clock (s) | `154` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Docs edit pass: a subagent made 9 changes in 2 cycles, and the agent made 1 more. Final prose-check exit 0. (2026-12-12T14:51:45Z)
- Clean clone: 676 passed, 0 failed. Baseline check: no new failures. (2026-12-12T14:51:58Z)
- Acceptance: accepted. 12 of 12 criteria verified, no open critical or high finding. (2026-12-12T14:51:58Z)
- Complete: P3 (2026-12-12T14:51:58Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T14:51:58Z` |
| End | `2026-12-12T14:53:30Z` |
| Wall clock | `1` |
| Wall clock (s) | `92` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P4 (2026-12-12T14:52:15Z)

- P4 closed: 2026-12-12T14:53:30Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `16` |
| Total wall clock (s) | `976` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `4` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 22s (run 48988008115, 2026-12-12T14:53:45Z)
- Merged: PR #9 (2026-12-12T14:53:30Z)
