---
title: "Build Log - 0000034-ecosystem-adapters"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000034-ecosystem-adapters

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000034-ecosystem-adapters` |
| Pipeline start | `2026-12-13T13:47:49Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-13T13:47:49Z` |
| End | `2026-12-13T13:50:38Z` |
| Wall clock | `2` |
| Wall clock (s) | `169` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: clean-clone npm test, 1183 passed, 0 failed. Output: scratchpad baseline-0034.txt. (2026-12-13T13:49:45Z)
- Backlog: 0000031 pulled in (this row ends the all-skip exit 0, per ADR-0025). (2026-12-13T13:49:45Z)
- Backlog: 0000032 pulled in (this row reads workspace dependencies as direct, per ADR-0025). (2026-12-13T13:49:45Z)
- Backlog: 0000013 and 0000030 left for row 0000035. (2026-12-13T13:49:45Z)
- P0 exchange (problem): Q: What must this row add? / A: An ecosystem seam, lockfiles in any folder, workspace direct dependencies, and a gate that fails when a lockfile goes unread. Source: north star and ADR-0025. (2026-12-13T13:49:45Z)
- P0 exchange (seam): Q: What does an adapter supply? / A: An id, an OSV ecosystem name, a purl type, its lockfile names, and a parse function. npm is the only adapter in this row. Source: ADR-0025. (2026-12-13T13:49:45Z)
- P0 exchange (checks): Q: How do checks meet other ecosystems? / A: Each check declares the ecosystems it serves, and the scan skips it for others. Every current check declares npm, so scores stay the same. Source: good practice. (2026-12-13T13:49:45Z)
- P0 exchange (discovery): Q: How does a GitHub scan find lockfiles? / A: One recursive tree call on the default branch, then one contents call per lockfile. A truncated tree reads the root only and records a skip. Source: GitHub REST docs and discovery. (2026-12-13T13:49:45Z)
- P0 exchange (limits): Q: What bounds the search? / A: node_modules folders skip, at most 100 lockfiles per repo, and the local walk stops at 200,000 entries. Extra lockfiles record a skip. Source: ADR-0024 walk caps. (2026-12-13T13:49:45Z)
- P0 exchange (report): Q: How does the report show several lockfiles? / A: Repo entries gain a lockfiles list. Packages gain ecosystem and lockfile fields. An additive change with a migration proposal. Source: hard limit 3. (2026-12-13T13:49:45Z)
- P0 exchange (workspaces): Q: Which packages count as direct? / A: Those the root entry or any workspace folder entry declares. Source: backlog 0000032. (2026-12-13T13:49:45Z)
- P0 exchange (gate): Q: When does a scan fail closed? / A: Exit 3 when a found lockfile went unread or the run scanned no lockfile. A block still exits 1, an error 2. --allow-skips returns 0. Source: north-star rule that a skip never passes as clean. (2026-12-13T13:49:45Z)
- P0 exchange (unused): Q: How does the unused rule work across lockfiles? / A: Each lockfile uses its own direct set against one repo-wide import read. Source: ADR-0024. (2026-12-13T13:49:45Z)
- P0 exchange (version): Q: Which version? / A: 0.14.0, a minor bump from 0.13.0. Source: run-start output. (2026-12-13T13:49:45Z)
- Scope Lock (happy path): A monorepo folder with two lockfiles reports both, and workspace dependencies read as direct. [source: agent] (2026-12-13T13:49:45Z) (2026-12-13T13:49:46Z)
- Scope Lock (first-run path): No state persists, so each run searches the tree afresh. [source: agent] (2026-12-13T13:49:46Z)
- Scope Lock (error path): A broken lockfile records a skip, and the run exits 3 unless --allow-skips. [source: agent] (2026-12-13T13:49:46Z)
- Scope Lock (cross-session continuity): Each run writes its own report files and never replaces an older one. [source: agent] (2026-12-13T13:49:46Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-13T13:49:46Z)
- Design confirmed: agent (2026-12-13T13:50:30Z)
- Complete: P0 (2026-12-13T13:50:38Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-13T13:50:38Z` |
| End | `2026-12-13T13:53:20Z` |
| Wall clock | `2` |
| Wall clock (s) | `162` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Requirement change: cosmetic: the unread-lockfile exit code moves from 3 to 4, as exit 3 already means a GitHub rate limit. P1 test impact scan found it. (2026-12-13T13:51:08Z)
- Consistency check: clean after 1 fix (units shared a test target label). (2026-12-13T13:53:20Z)
- Complete: P1 (2026-12-13T13:53:20Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-13T13:53:20Z` |
| End | `2026-12-13T14:07:32Z` |
| Wall clock | `14` |
| Wall clock (s) | `852` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U2 (2026-12-13T13:53:45Z)
- GREEN: U2 (2026-12-13T13:54:10Z)
- Done: U2 (code, inline, high, 2026-12-13T13:54:10Z)
- Tests run: REQ-062: src/scanner/test/lockfile.test.mjs, src/scanner/test/unused-dependency.test.mjs (2026-12-13T13:54:10Z)
- RED: U1 (2026-12-13T13:54:36Z)
- GREEN: U1 (2026-12-13T13:55:17Z)
- Done: U1 (code, inline, high, 2026-12-13T13:55:17Z)
- Tests run: REQ-060: src/scanner/test/ecosystems.test.mjs, src/scanner/test/score.test.mjs, and every check suite (2026-12-13T13:55:17Z)
- RED: U3 (2026-12-13T13:55:59Z)
- GREEN: U3 (2026-12-13T13:56:34Z)
- Done: U3 (code, inline, high, 2026-12-13T13:56:34Z)
- Tests run: REQ-061: src/scanner/test/github.test.mjs, src/scanner/test/lockfile-search.test.mjs (2026-12-13T13:56:34Z)
- RED: U4 (2026-12-13T13:58:11Z)
- GREEN: U4 (2026-12-13T14:01:29Z)
- Done: U4 (code, inline, high, 2026-12-13T14:01:29Z)
- Tests run: REQ-061, REQ-063: every suite under src/scanner/test, 1223 passed, 0 failed (2026-12-13T14:01:29Z)
- Deviation: a truncated tree scans every lockfile it lists, not the root only. It reads more and still records the skip. Design and docs updated. (2026-12-13T14:01:29Z)
- Deviation: an unreachable part of a search records one skipped entry per lockfile name, with a ** path, such as **/package-lock.json. The migration proposal names the pattern. (2026-12-13T14:01:29Z)
- RED: U5 (2026-12-13T14:01:48Z)
- GREEN: U5 (2026-12-13T14:03:43Z)
- Done: U5 (content, inline, none, 2026-12-13T14:03:43Z)
- Review: fresh-context reviewer found 3 defects and 1 gate gap. Each got a RED test, then a fix. (2026-12-13T14:07:20Z)
- Rework: REQ-061 (U4): a rate limit inside a repo dropped its scanned lockfiles from the partial report (2026-12-13T14:07:20Z)
- Rework: REQ-062 (U2): a hoisted copy read as direct when the declaring workspace held its own nested copy (2026-12-13T14:07:20Z)
- Rework: REQ-062 (U2): a file: target outside the repo counted as a workspace folder (2026-12-13T14:07:20Z)
- Rework: REQ-061 (U3): a tree 404 read as no lockfile, and a branch slash went out as %2F (2026-12-13T14:07:20Z)
- Tests run: REQ-061, REQ-062: every suite under src/scanner/test, 1226 passed, 0 failed (2026-12-13T14:07:20Z)
- Tests run: full suite: 1226 passed, 0 failed (2026-12-13T14:07:32Z)
- Complete: P2 (2026-12-13T14:07:32Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:07:32Z` |
| End | `2026-12-13T14:11:26Z` |
| Wall clock | `3` |
| Wall clock (s) | `234` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Tests run: clean clone full suite: 1226 passed, 0 failed (2026-12-13T14:10:21Z)
- Baseline check: no new failures. Archetype gates: none installed (2026-12-13T14:10:21Z)
- Verify: 11 criteria verified, REQ-061 AC-2 not-verifiable live (proxy refuses GitHub repo reads) (2026-12-13T14:10:21Z)
- Dispatch: docs edit pass subagent, primary tier, 54 added doc lines (2026-12-13T14:10:21Z)
- Docs edit pass: 4 of 14 docs edited in 1 cycle, prose-check exit 0. The pipe and 300-char facts stay in ADR-0013 (2026-12-13T14:11:09Z)
- Complete: P3 (2026-12-13T14:11:26Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:11:26Z` |
| End | `2026-12-13T14:13:08Z` |
| Wall clock | `1` |
| Wall clock (s) | `102` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 4 (the P2 review fixes, each a Rework line) (2026-12-13T14:11:47Z)
- Complete: P4 (2026-12-13T14:11:47Z)

- P4 closed: 2026-12-13T14:13:08Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `25` |
| Total wall clock (s) | `1519` |
| Total agents spawned | `2` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `2` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `4` |
| Phases skipped | `none` |
- CI duration: 30s (run 49119947869, 2026-12-13T14:13:16Z)
- Merged: PR #20 (2026-12-13T14:13:08Z)
