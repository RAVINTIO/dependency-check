---
title: "Build Log - 0000052-pnpm-yarn-berry"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000052-pnpm-yarn-berry

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000052-pnpm-yarn-berry` |
| Pipeline start | `2026-12-13T14:38:53Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:38:53Z` |
| End | `2026-12-13T14:44:29Z` |
| Wall clock | `5` |
| Wall clock (s) | `336` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog: 0000053 (Yarn workspace manifests) stays open. This row reads lockfile text only (2026-12-13T14:44:25Z)
- Baseline: clean-clone npm test, 1281 passed, 0 failed. Output: scratchpad baseline-0052.txt. (2026-12-13T14:44:25Z)
- P0 exchange (yaml): Q: How does the scanner read YAML with no library? / A: A subset reader that refuses anchors, tags, and block scalars by line. Source: ADR-0002 and discovery samples. (2026-12-13T14:44:25Z)
- P0 exchange (pnpm flags): Q: Where do pnpm direct and dev flags come from? / A: The importers, which list every workspace. No manifest read. Source: discovery. (2026-12-13T14:44:25Z)
- P0 exchange (env doc): Q: What about the pnpm 9 env document? / A: Scan it, with its packages marked dev, as build tools still run. Source: north-star rule that a skip never passes as clean. (2026-12-13T14:44:25Z)
- P0 exchange (berry hash): Q: How does a Yarn 2+ package with only a zip checksum score? / A: A 0-point info finding, as for git sources. Source: ADR-0012. (2026-12-13T14:44:25Z)
- P0 exchange (registry): Q: Does a pnpm package with no tarball URL get a guessed npm URL? / A: No. The lockfile names no registry, so registry identity skips it with an info finding. Source: good practice, never infer. (2026-12-13T14:44:25Z)
- P0 exchange (version): Q: Which version? / A: 0.16.0, a minor bump from 0.15.0. Source: run-start output. (2026-12-13T14:44:25Z)
- Scope Lock (happy path): A pnpm workspace repo gets every npm check, with flags from the importers. [source: agent] (2026-12-13T14:44:25Z)
- Scope Lock (first-run path): No state persists, so each run reads the files afresh. [source: agent] (2026-12-13T14:44:25Z)
- Scope Lock (error path): YAML outside the subset leaves the lockfile unread with the line number, and the run exits 4. [source: agent] (2026-12-13T14:44:25Z)
- Scope Lock (cross-session continuity): Each run writes its own report files and never replaces an older one. [source: agent] (2026-12-13T14:44:25Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-13T14:44:25Z)
- Design confirmed: agent (2026-12-13T14:44:25Z)
- Complete: P0 (2026-12-13T14:44:29Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:44:29Z` |
| End | `2026-12-13T14:46:36Z` |
| Wall clock | `2` |
| Wall clock (s) | `127` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean (2026-12-13T14:46:36Z)
- Complete: P1 (2026-12-13T14:46:36Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:46:42Z` |
| End | `2026-12-13T23:01:32Z` |
| Wall clock | `494` |
| Wall clock (s) | `29690` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-13T14:47:39Z)
- GREEN: U1 (2026-12-13T22:55:30Z)
- Tests run: REQ-068: src/scanner/test/yaml-subset.test.mjs (2026-12-13T22:55:30Z)
- Deviation: the pnpm repo's lockfile holds a pnpm 11 second document, lockfileVersion 13.0, in a many-line flow form. The reader reads it. The pnpm parser refuses version 13 by name (2026-12-13T22:55:30Z)
- Done: U1 (code, inline, high, 2026-12-13T22:55:30Z)
- RED: U4 (2026-12-13T22:55:48Z)
- GREEN: U4 (2026-12-13T22:55:58Z)
- Tests run: REQ-071: src/scanner/test/score.test.mjs, src/scanner/test/registry-identity.test.mjs (2026-12-13T22:55:58Z)
- Done: U4 (code, inline, high, 2026-12-13T22:55:58Z)
- RED: U2 (2026-12-13T22:57:29Z)
- GREEN: U2 (2026-12-13T22:58:28Z)
- Tests run: REQ-069: src/scanner/test/pnpm-lock.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/lockfile-search.test.mjs, src/scanner/test/scan.test.mjs (2026-12-13T22:58:28Z)
- Real pnpm files: vite 1217 packages, Vue 3.3 755, Vue 3.2 956. Dev flags agree with pnpm's own dev field for 1663 packages. pnpm 11 version 13.0 reads as unread (2026-12-13T22:58:28Z)
- Done: U2 (code, inline, high, 2026-12-13T22:58:28Z)
- RED: U3 (2026-12-13T22:59:24Z)
- GREEN: U3 (2026-12-13T23:00:11Z)
- Tests run: REQ-070: src/scanner/test/yarn-berry.test.mjs, src/scanner/test/yarn-lock.test.mjs, src/scanner/test/scan.test.mjs (2026-12-13T23:00:11Z)
- Real Berry file: 1868 packages from 1926 entries, 16 direct, workspace note, 51 ms (2026-12-13T23:00:11Z)
- Done: U3 (code, inline, high, 2026-12-13T23:00:11Z)
- RED: U5 (2026-12-13T23:00:21Z)
- GREEN: U5 (2026-12-13T23:01:12Z)
- Done: U5 (content, inline, none, 2026-12-13T23:01:12Z)
- Tests run: full suite: 1306 passed, 0 failed (2026-12-13T23:01:32Z)
- Complete: P2 (2026-12-13T23:01:32Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-13T23:01:32Z` |
| End | `2026-12-13T23:06:10Z` |
| Wall clock | `4` |
| Wall clock (s) | `278` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: inline, 21 added lines in 7 docs. 1 edit: lockfile-forms names every Yarn form for package.json flags. 1 cycle. prose-check exit 0 (2026-12-13T23:05:00Z)
- RED: U3 (2026-12-13T23:05:26Z)
- Rework: REQ-070 (U3): a Yarn 2 patch range with no protocol dropped its edge, and a direct patch range left its package not direct. Review finding (2026-12-13T23:05:53Z)
- Rework: REQ-071 (U4): the Yarn 2+ pattern matched scp-style git URLs such as git@myhost:org/repo. It now names Yarn protocols. Review finding (2026-12-13T23:05:53Z)
- Rework: REQ-068 (U1): a list item after a key on one line read as text. It now fails. Review finding (2026-12-13T23:05:53Z)
- Deviation: the reader reads a many-line flow document, which the design barred. Design and ADR-0028 updated (2026-12-13T23:05:53Z)
- GREEN: U3 (2026-12-13T23:05:53Z)
- Tests run: full suite: 1308 passed, 0 failed (2026-12-13T23:05:53Z)
- Clean clone: 1308 passed, 0 failed. Baseline check: no new failures. Archetype gates: none installed (2026-12-13T23:06:10Z)
- Complete: P3 (2026-12-13T23:06:10Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-13T23:06:15Z` |
| End | `2026-12-13T23:07:31Z` |
| Wall clock | `1` |
| Wall clock (s) | `76` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3 (2026-12-13T23:06:31Z)
- Complete: P4 (2026-12-13T23:06:31Z)

- P4 closed: 2026-12-13T23:07:31Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `508` |
| Total wall clock (s) | `30518` |
| Total agents spawned | `0` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `0` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 11s (run 49176670960, 2026-12-13T23:07:51Z)
- Merged: PR #22 (2026-12-13T23:07:31Z)
