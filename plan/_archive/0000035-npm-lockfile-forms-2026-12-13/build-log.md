---
title: "Build Log - 0000035-npm-lockfile-forms"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000035-npm-lockfile-forms

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000035-npm-lockfile-forms` |
| Pipeline start | `2026-12-13T14:13:29Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:13:29Z` |
| End | `2026-12-13T14:17:54Z` |
| Wall clock | `4` |
| Wall clock (s) | `265` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Backlog: 0000013 (lockfile v1) and 0000030 (shrinkwrap) pulled in. Both serve this row (2026-12-13T14:15:24Z)
- Roadmap: row split. 0000052 takes pnpm and Yarn Berry (2026-12-13T14:15:24Z)
- Baseline: clean-clone npm test, 1226 passed, 0 failed. Output: scratchpad baseline-0035.txt. (2026-12-13T14:17:03Z)
- P0 exchange (problem): Q: What must this row add? / A: Shrinkwrap, npm 6 lockfiles, and classic yarn.lock through the npm adapter. pnpm and Yarn Berry need a YAML reader, so row 0000052 takes them. Source: north star tier 2 and ADR-0002. (2026-12-13T14:17:03Z)
- P0 exchange (shrinkwrap): Q: What if a folder holds both npm lockfiles? / A: Scan both. npm prefers shrinkwrap, but a scan that drops a file can hide a package. Source: north-star rule that a skip never passes as clean. (2026-12-13T14:17:03Z)
- P0 exchange (manifest): Q: Where do direct and dev flags come from? / A: npm 6 dev flags come from the lockfile. Direct flags, and yarn dev flags, come from the package.json beside the lockfile. Source: discovery. (2026-12-13T14:17:03Z)
- P0 exchange (dev rule): Q: When is a yarn package dev? / A: When root dev dependencies reach it and runtime and optional dependencies do not. Unknown means not dev, so the vulnerability check never softens. Source: good practice, fail closed. (2026-12-13T14:17:03Z)
- P0 exchange (note): Q: How does the report show incomplete flags? / A: An optional note on the lockfile entry. An additive data-contract change with a migration proposal. Source: hard limit 3. (2026-12-13T14:17:03Z)
- P0 exchange (folders): Q: What about link:, portal:, and file: yarn entries? / A: Skip them, as npm v2 skips link entries. Source: lockfile.mjs link rule. (2026-12-13T14:17:04Z)
- P0 exchange (hashes): Q: What about a sha1 only in the resolved fragment? / A: Turn it into a sha1 SRI token and strip the fragment from resolved. Source: yarn lockfile format. (2026-12-13T14:17:04Z)
- P0 exchange (berry): Q: What does a Yarn 2+ lockfile do? / A: It records an unread reason that names the format, so the gate fails until row 0000052. Source: ADR-0026. (2026-12-13T14:17:04Z)
- P0 exchange (version): Q: Which version? / A: 0.15.0, a minor bump from 0.14.0. Source: run-start output. (2026-12-13T14:17:04Z)
- Scope Lock (happy path): A yarn.lock with a package.json gets every npm check, with direct and dev flags. [source: agent] (2026-12-13T14:17:04Z)
- Scope Lock (first-run path): No state persists, so each run reads the files afresh. [source: agent] (2026-12-13T14:17:04Z)
- Scope Lock (error path): A missing package.json still scans every package, marks none direct or dev, and notes why. [source: agent] (2026-12-13T14:17:04Z)
- Scope Lock (cross-session continuity): Each run writes its own report files and never replaces an older one. [source: agent] (2026-12-13T14:17:04Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-13T14:17:04Z)
- Design confirmed: agent (2026-12-13T14:17:51Z)
- Complete: P0 (2026-12-13T14:17:54Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:17:54Z` |
| End | `2026-12-13T14:19:59Z` |
| Wall clock | `2` |
| Wall clock (s) | `125` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean on the first run (2026-12-13T14:19:59Z)
- Complete: P1 (2026-12-13T14:19:59Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:19:59Z` |
| End | `2026-12-13T14:34:52Z` |
| Wall clock | `14` |
| Wall clock (s) | `893` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- RED: U1 (2026-12-13T14:20:37Z)
- GREEN: U1 (2026-12-13T14:21:07Z)
- Tests run: REQ-064, REQ-067: manifest.test.mjs, ecosystems.test.mjs, lockfile-search.test.mjs (2026-12-13T14:21:07Z)
- Done: U1 (code, inline, high, 2026-12-13T14:21:07Z)
- RED: U2 (2026-12-13T14:21:53Z)
- GREEN: U2 (2026-12-13T14:22:33Z)
- Tests run: REQ-065: lockfile-v1.test.mjs, lockfile.test.mjs, ecosystems.test.mjs (2026-12-13T14:22:33Z)
- Done: U2 (code, inline, high, 2026-12-13T14:22:33Z)
- RED: U3 (2026-12-13T14:23:31Z)
- GREEN: U3 (2026-12-13T14:24:41Z)
- Tests run: REQ-066: yarn-lock.test.mjs, manifest.test.mjs, ecosystems.test.mjs (2026-12-13T14:24:41Z)
- Probe: real yarn (1061), React (2042), and npm 6 (834) lockfiles parse. Direct counts match each manifest, less its folder entry (2026-12-13T14:24:41Z)
- Done: U3 (code, inline, high, 2026-12-13T14:24:41Z)
- RED: U4 (2026-12-13T14:25:28Z)
- GREEN: U4 (2026-12-13T14:26:24Z)
- Tests run: REQ-067: scan.test.mjs, report.test.mjs, cli.test.mjs, github.test.mjs, lockfile tests (2026-12-13T14:26:24Z)
- Deviation: the test impact scan missed two scan.test.mjs cases. A failed or truncated search now records 3 skip entries, one per npm lockfile name. Both cases now expect 3 (2026-12-13T14:26:24Z)
- Done: U4 (code, inline, high, 2026-12-13T14:26:24Z)
- RED: U5 (2026-12-13T14:28:38Z)
- GREEN: U5 (2026-12-13T14:28:39Z)
- Done: U5 (content, inline, none, 2026-12-13T14:28:39Z)
- Rework: REQ-066 (U3): a folder entry dropped its edges, so its runtime packages read dev (2026-12-13T14:34:37Z)
- Rework: REQ-065 (U2): a file: entry hid the packages nested under it (2026-12-13T14:34:37Z)
- Rework: REQ-066 (U3): a stale runtime range with two versions marked shared packages dev (2026-12-13T14:34:37Z)
- Rework: REQ-066 (U3): a key that mixed a folder range hid a registry package (2026-12-13T14:34:37Z)
- Rework: REQ-067 (U1): manifestFor missed lockfileVersion 1.0 and 1e0 (2026-12-13T14:34:37Z)
- Rework: REQ-067 (U4): a companion note named the lockfile in size and fetch reasons (2026-12-13T14:34:37Z)
- Rework: REQ-066 (U3): a quoted block name dropped its edges (2026-12-13T14:34:37Z)
- Rework: REQ-066 (U3): a sha1 fragment copy beside a sha512 copy set copiesDiffer (2026-12-13T14:34:37Z)
- Deviation: the v1 file: rule and yarn folder rule changed after review. Design, ADR-0027, and docs/lockfile-forms.md match the code (2026-12-13T14:34:37Z)
- Tests run: REQ-065, REQ-066, REQ-067: yarn-lock, lockfile-v1, ecosystems, manifest, lockfile, scan req-061 and req-067 (2026-12-13T14:34:38Z)
- Tests run: full suite: 1281 passed, 0 failed (2026-12-13T14:34:52Z)
- Dispatch: fresh-context review subagent on the P2 parsers. 8 findings, all fixed (2026-12-13T14:34:52Z)
- Complete: P2 (2026-12-13T14:34:52Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:34:52Z` |
| End | `2026-12-13T14:37:04Z` |
| Wall clock | `2` |
| Wall clock (s) | `132` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Tests run: clean clone full suite: 1281 passed, 0 failed (2026-12-13T14:35:41Z)
- Baseline check: no new failures. Archetype gates: none installed (2026-12-13T14:35:41Z)
- Dispatch: docs edit pass subagent, primary tier, 97 added doc lines (2026-12-13T14:35:41Z)
- Verify: 6 brief criteria verified live. REQ-067 AC-3 not-verifiable live (proxy refuses GitHub repo reads) (2026-12-13T14:36:17Z)
- Docs edit pass: 3 of 8 docs edited in 1 cycle, prose-check exit 0. Two fixes corrected claims against the code (2026-12-13T14:36:44Z)
- Complete: P3 (2026-12-13T14:37:04Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-13T14:37:04Z` |
| End | `2026-12-13T14:38:31Z` |
| Wall clock | `1` |
| Wall clock (s) | `87` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 8 (the P2 review fixes, each a Rework line) (2026-12-13T14:37:20Z)
- Complete: P4 (2026-12-13T14:37:20Z)

- P4 closed: 2026-12-13T14:38:31Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `25` |
| Total wall clock (s) | `1502` |
| Total agents spawned | `2` |
| Total MCP calls | `0` |
| Phases using parallelism | `0` |
| Primary tier agent calls | `2` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `8` |
| Phases skipped | `none` |
- CI duration: 27s (run 49122599468, 2026-12-13T14:38:42Z)
- Merged: PR #21 (2026-12-13T14:38:31Z)
