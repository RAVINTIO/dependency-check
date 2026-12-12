---
title: "Build Log - 0000024-bug-hunt-round-1"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000024-bug-hunt-round-1

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000024-bug-hunt-round-1` |
| Pipeline start | `2026-12-12T09:29:53Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:29:53Z` |
| End | `2026-12-12T09:33:55Z` |
| Wall clock | `4` |
| Wall clock (s) | `242` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `2` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Baseline: clean-clone npm test, 212 passed, 0 failed (2026-12-12T09:30:35Z)
- Track: light. The row is a fix round, and the hunt findings become its requirements. (2026-12-12T09:30:35Z)
- Backlog 0000017: pulled in. The round fixes the local lockfile read cap, and the GitHub body cap is the same defect. (2026-12-12T09:33:37Z)
- Backlog 0000013: left. Lockfile v1 support is a feature, not a fix. (2026-12-12T09:33:37Z)
- Backlog 0000015: left. Report file mode belongs to the reports round. (2026-12-12T09:33:37Z)

P0 exchange (expected behaviour): Q: What must the round fix? / A: Each of the 14 confirmed bugs in discovery behaves as the data contract, the ADRs, and npm expect. Duplicate package versions merge into one entry, as the contract says. A `0.0.x` patch fix counts as breaking, as npm's caret rule does. Source: discovery hunt findings and the data contract.

P0 exchange (acceptance check): Q: How does the round prove each fix? / A: Each bug gets a failing test first, then a fix. Each EDGE-OK case from the hunt becomes a regression test. The full suite and CI stay green. Source: ADR-0009.

P0 exchange (version): Q: Which version? / A: 0.3.1, a patch bump. The round fixes defects and adds no check area. Source: semver and run-start output.
- Design confirmed: agent (2026-12-12T09:33:55Z)
- Run speed: standard (2026-12-12T09:33:55Z)
- Complete: P0 (2026-12-12T09:33:55Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:33:55Z` |
| End | `2026-12-12T09:35:13Z` |
| Wall clock | `1` |
| Wall clock (s) | `78` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean (2026-12-12T09:35:13Z)
- Complete: P1 (2026-12-12T09:35:13Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:35:13Z` |
| End | `2026-12-12T09:44:34Z` |
| Wall clock | `9` |
| Wall clock (s) | `561` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `4` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- In progress: U1 REQ-011 TDD track (2026-12-12T09:35:13Z)
- In progress: U2 REQ-012 TDD track (2026-12-12T09:35:13Z)
- In progress: U3 REQ-013 TDD track (2026-12-12T09:35:13Z)
- RED: U1 REQ-011 TDD track (2026-12-12T09:41:06Z)
- GREEN: U1 REQ-011 TDD track (2026-12-12T09:41:07Z)
- Done: U1 REQ-011 TDD track (code, primary, high, 2026-12-12T09:41:07Z)
- RED: U2 REQ-012 TDD track (2026-12-12T09:41:07Z)
- GREEN: U2 REQ-012 TDD track (2026-12-12T09:41:08Z)
- Done: U2 REQ-012 TDD track (code, primary, high, 2026-12-12T09:41:08Z)
- RED: U3 REQ-013 TDD track (2026-12-12T09:41:08Z)
- GREEN: U3 REQ-013 TDD track (2026-12-12T09:41:09Z)
- Done: U3 REQ-013 TDD track (code, primary, high, 2026-12-12T09:41:09Z)
- Tests run: U1 lockfile 47 of 47, U2 scan and github 52 of 52, U3 advisory 81 of 81. (2026-12-12T09:41:09Z)
- Tests run: the full suite passes 274 of 274 after the CLI test fix. (2026-12-12T09:41:09Z)
- Deviation: the CLI exit-2 test now uses a symlink loop, because a directory lockfile skips the repo. (2026-12-12T09:41:09Z)
- Deviation: U1 also fixed a root dependencies string that listed index keys as direct names. (2026-12-12T09:41:09Z)
- Deviation: kev is false without CVEs when a KEV client exists, and null without a client. (2026-12-12T09:41:09Z)
- RED: U4 living docs (docs, 2026-12-12T09:41:51Z)
- GREEN: U4 living docs (docs, 2026-12-12T09:41:52Z)
- Done: U4 living docs (docs, inline, none, 2026-12-12T09:41:52Z)
- Docs check: ship ok after the data contract, usage, ADR-0010, and index edits. (2026-12-12T09:41:52Z)
- Review: 3 findings confirmed and fixed test first. EPSS text cut, aliases guarded, and quoted keys kept whole. (2026-12-12T09:44:29Z)
- Deviation: the local reader now opens the lockfile once, which closes a stat and read race. (2026-12-12T09:44:29Z)
- Deviation: bidi and line separator characters show as ? in reasons. Backlog 0000029 holds the unread response bodies. (2026-12-12T09:44:29Z)
- Tests run: the full suite passes 281 of 281 after the review fixes. (2026-12-12T09:44:29Z)
- Complete: P2 (2026-12-12T09:44:34Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:44:34Z` |
| End | `2026-12-12T09:47:29Z` |
| Wall clock | `2` |
| Wall clock (s) | `175` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Tests run: the clean clone passes 281 of 281. The baseline check shows no new failures. (2026-12-12T09:46:33Z)
- Verification: 9 criteria and 2 NFRs verified by CLI and check runs. 2 rest on tests that need a token. (2026-12-12T09:46:33Z)
- Security: 0 critical, 0 high. S-005 stays open in backlog 0000029. (2026-12-12T09:46:34Z)
- Docs edit pass: 6 docs, 10 changes in 1 cycle, prose-check exit 0. (2026-12-12T09:47:28Z)
- Complete: P3 (2026-12-12T09:47:29Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:47:29Z` |
| End | `2026-12-12T09:49:03Z` |
| Wall clock | `1` |
| Wall clock (s) | `94` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 3. Review rework, a test file rebuilt after escape codes broke, and a long sentence split. (2026-12-12T09:47:46Z)
- Complete: P4 (2026-12-12T09:47:46Z)

- P4 closed: 2026-12-12T09:49:03Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `19` |
| Total wall clock (s) | `1150` |
| Total agents spawned | `7` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `7` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 10s (run 48959693285, 2026-12-12T09:49:08Z)
- Merged: PR #4 (2026-12-12T09:49:03Z)
