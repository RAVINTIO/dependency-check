---
title: "Build Log - 0000025-bug-hunt-round-2"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000025-bug-hunt-round-2

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000025-bug-hunt-round-2` |
| Pipeline start | `2026-12-12T09:49:31Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:49:31Z` |
| End | `2026-12-12T09:53:09Z` |
| Wall clock | `3` |
| Wall clock (s) | `218` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `3` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Baseline: clean clone of df01b9b, 281 passed, output in the scratchpad base25.txt. (2026-12-12T09:50:03Z)
- Track: light. The row is a bug hunt that fixes defects in existing code. (2026-12-12T09:50:03Z)
- Backlog: pull in 0000029 for round 2. Leave 0000013 and 0000015 for later rows. (2026-12-12T09:50:03Z)
- Hunt: 3 hunters dispatched for the GitHub client, the OSV client, and the EPSS and KEV feeds. (2026-12-12T09:50:03Z)
- Backlog 0000029: pulled in. Unread failure bodies are a network client defect. (2026-12-12T09:53:04Z)
- Backlog 0000013: left. Lockfile v1 support is a feature, not a fix. (2026-12-12T09:53:04Z)
- Backlog 0000015: left. Report file mode belongs to the reports round. (2026-12-12T09:53:04Z)

P0 exchange (expected behaviour): Q: What must the round fix? / A: Each of the 16 confirmed bugs in discovery behaves as the ADRs and the usage doc expect. Any GitHub rate limit exits 3. A dead feed costs one attempt per run, as ADR-0007 says. A withdrawn OSV record drops only that record. Source: discovery hunt findings and ADR-0005, ADR-0007.

P0 exchange (acceptance check): Q: How does the round prove each fix? / A: Each bug gets a failing test first, then a fix. Each EDGE-OK case from the hunt becomes a regression test. The full suite and CI stay green. Source: ADR-0009.

P0 exchange (version): Q: Which version? / A: 0.3.2, a patch bump. The round fixes defects and adds no check area. Source: semver and round 1.
- Design confirmed: agent (2026-12-12T09:53:04Z)
- Run speed: standard (2026-12-12T09:53:09Z)
- Complete: P0 (2026-12-12T09:53:09Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:53:09Z` |
| End | `2026-12-12T09:54:59Z` |
| Wall clock | `1` |
| Wall clock (s) | `110` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean. (2026-12-12T09:54:59Z)
- Complete: P1 (2026-12-12T09:54:59Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:54:59Z` |
| End | `2026-12-12T10:05:35Z` |
| Wall clock | `10` |
| Wall clock (s) | `636` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `4` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- In progress: U1 body reader (inline) (2026-12-12T09:54:59Z)
- RED: U1 body reader (code, 2026-12-12T09:55:30Z)
- GREEN: U1 body reader (code, 2026-12-12T09:55:34Z)
- Done: U1 body reader (code, inline, none, 2026-12-12T09:55:34Z)
- In progress: U2 REQ-014 TDD track (2026-12-12T09:55:34Z)
- In progress: U3 REQ-015 TDD track (2026-12-12T09:55:34Z)
- In progress: U4 REQ-016 TDD track (2026-12-12T09:55:34Z)
- RED: U2 REQ-014 TDD track (2026-12-12T10:03:09Z)
- GREEN: U2 REQ-014 TDD track (2026-12-12T10:03:10Z)
- Done: U2 REQ-014 TDD track (code, primary, high, 2026-12-12T10:03:10Z)
- RED: U3 REQ-015 TDD track (2026-12-12T10:03:10Z)
- GREEN: U3 REQ-015 TDD track (2026-12-12T10:03:11Z)
- Done: U3 REQ-015 TDD track (code, primary, high, 2026-12-12T10:03:11Z)
- RED: U4 REQ-016 TDD track (2026-12-12T10:03:11Z)
- GREEN: U4 REQ-016 TDD track (2026-12-12T10:03:12Z)
- Done: U4 REQ-016 TDD track (code, primary, high, 2026-12-12T10:03:12Z)
- Tests run: U2 GitHub 129 of 129, U3 OSV 156 of 156, U4 feeds 59 of 59. Full suite 426 of 426. (2026-12-12T10:03:12Z)
- Deviation: a repo list page with no new repo ends the list. Only the 1,000-page cap raises an error, so REQ-014 AC-2 now says so. (2026-12-12T10:03:12Z)
- Deviation: 3 feed test assertions changed. Two follow ADR-0011, and one follows the F-4 copy rule. (2026-12-12T10:03:12Z)
- Deviation: a --path scan ignores GITHUB_TOKEN, so the token check runs only for a GitHub scan. (2026-12-12T10:03:12Z)
- RED: U5 living docs (docs, 2026-12-12T10:03:55Z)
- GREEN: U5 living docs (docs, 2026-12-12T10:03:56Z)
- Done: U5 living docs (docs, inline, none, 2026-12-12T10:03:56Z)
- Deviation: the architecture ADR list became a table, as an 11th item broke the list limit. (2026-12-12T10:03:56Z)
- Review: 1 finding confirmed and fixed test first. A repo whose every advisory record answers 404 now gets the warning. (2026-12-12T10:05:34Z)
- Review: a locked body now gives a read BodyError. Concurrent EPSS lookups stay out of scope, as the scan runs them one after another. (2026-12-12T10:05:34Z)
- Tests run: the full suite passes 429 of 429 after the review fixes. (2026-12-12T10:05:34Z)
- Complete: P2 (2026-12-12T10:05:35Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:05:35Z` |
| End | `2026-12-12T10:08:40Z` |
| Wall clock | `3` |
| Wall clock (s) | `185` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Tests run: the clean clone passes 429 of 429. The baseline check shows no new failures. (2026-12-12T10:07:33Z)
- Verification: 8 criteria and 2 NFRs verified against a local server or the CLI. 2 rest on tests. (2026-12-12T10:07:33Z)
- Security: 0 critical, 0 high, 0 open. (2026-12-12T10:07:33Z)
- Docs edit pass: 4 docs, 13 changes in 1 cycle, prose-check exit 0. (2026-12-12T10:08:40Z)
- Complete: P3 (2026-12-12T10:08:40Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T10:08:40Z` |
| End | `2026-12-12T10:10:02Z` |
| Wall clock | `1` |
| Wall clock (s) | `82` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 2. Review rework for the all-404 case, and a plan table fixed after the consistency check. (2026-12-12T10:08:57Z)
- Complete: P4 (2026-12-12T10:08:57Z)

- P4 closed: 2026-12-12T10:10:02Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `20` |
| Total wall clock (s) | `1231` |
| Total agents spawned | `8` |
| Total MCP calls | `0` |
| Phases using parallelism | `2` |
| Primary tier agent calls | `8` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `2` |
| Phases skipped | `none` |
- CI duration: 9s (run 48961564997, 2026-12-12T10:10:10Z)
- Merged: PR #5 (2026-12-12T10:10:02Z)
