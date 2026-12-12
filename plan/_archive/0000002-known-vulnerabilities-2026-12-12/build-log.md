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
| End | `2026-12-12T02:53:30Z` |
| Wall clock | `1` |
| Wall clock (s) | `106` |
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

P0 exchange (problem): Q: What must this row add? / A: Each package version gets a check against OSV advisories and malicious-package entries, with the fix version. Source: north-star area 2 and roadmap row 2.

P0 exchange (integrations): Q: Which source? / A: The OSV API at `api.osv.dev`. It aggregates the GitHub Advisory Database, NVD aliases, and the OSV malicious-packages feed. Source: north-star design tip to reuse deps.dev, OSV, and Scorecard.

P0 exchange (calls): Q: How to keep the call count low? / A: One `querybatch` call per 1,000 unique package versions, then one record fetch per unique advisory id. A run-wide cache serves repeats across repos. Source: good practice.

P0 exchange (interface): Q: How does a check get batch data before scoring? / A: Checks gain an optional `prepare(packages, context)` step that runs once per repo before `run`. Source: ADR-0004 extended, ADR to follow.

P0 exchange (policy): Q: How does an advisory map to a finding? / A: A malicious entry blocks at 100 points. GitHub severity CRITICAL blocks at 60 points. HIGH warns at 40, MODERATE warns at 20, LOW is info at 5, and no severity warns at 20. Source: north-star allow, warn, or block rule.

P0 exchange (failure): Q: What if OSV fails? / A: Each package version in that repo gets a `warn` finding worth 20 points that names the failure. The scan goes on, and the report shows the gap. Source: good practice for a safety tool.

P0 exchange (data): Q: Does the report shape change? / A: Findings gain an optional `advisory` object with id, aliases, severity, fixed version, and URL. The change is additive, so `schemaVersion` stays 1. Source: ADR-0003 and CLAUDE.md hard limit 3.

P0 exchange (NFR): Q: What targets apply? / A: Each OSV call times out after 30 seconds. Scoring 1,000 package versions with OSV answers from a fake still takes under 2 seconds. Source: the prior NFRs.

P0 exchange (decomposition): Q: Does the row fit 8 points? / A: OSV client M, vulnerability check M, report advisory fields S, scan wiring S: 6 points. Source: `releaseSize` medium.

P0 exchange (version): Q: Which version? / A: 0.2.0, a minor bump from 0.1.0. Source: run-start output.

Scope Lock (happy path): The scan sends package versions to OSV in batches. The report shows each advisory with its decision and fix version. [source: agent]

Scope Lock (first-run path): The cache starts empty in each run and needs no stored state. [source: agent]

Scope Lock (error path): An OSV failure gives each package version in the repo a warn finding, and the scan goes on. [source: agent]

Scope Lock (cross-session continuity): OSV data lives in memory only, so a rerun repeats the lookups. [source: agent]

Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-12T02:53:30Z)
Run speed: standard (2026-12-12T02:53:30Z)
- Complete: P0 (2026-12-12T02:53:30Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:53:30Z` |
| End | `2026-12-12T02:55:17Z` |
| Wall clock | `1` |
| Wall clock (s) | `107` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P1 (2026-12-12T02:55:17Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T02:55:17Z` |
| End | `2026-12-12T03:06:40Z` |
| Wall clock | `11` |
| Wall clock (s) | `683` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `4` |
| MCP calls | `0` |
| Parallel task batches | `2` |
| Notes | `none` |
- In progress: U1 semver (2026-12-12T02:55:26Z)
- RED: U1 semver (2026-12-12T02:55:27Z)
- GREEN: U1 semver (2026-12-12T02:55:41Z)
- Done: U1 semver (code, inline, none, 2026-12-12T02:55:41Z)
- Tests run: REQ-006: src/scanner/test/semver.test.mjs, 5 passed (2026-12-12T02:55:41Z)
- In progress: REQ-005 TDD track (2026-12-12T02:56:18Z)
- In progress: REQ-006 TDD track (2026-12-12T02:56:18Z)
- RED: REQ-006 TDD track (2026-12-12T02:58:00Z)
- GREEN: REQ-006 TDD track (2026-12-12T02:58:01Z)
- Done: REQ-006 TDD track (code, primary, high, 2026-12-12T02:58:01Z)
- Tests run: REQ-006: src/scanner/test/known-vulnerability.test.mjs, 21 passed (2026-12-12T02:58:01Z)
- RED: REQ-005 TDD track (2026-12-12T02:58:49Z)
- GREEN: REQ-005 TDD track (2026-12-12T02:58:50Z)
- Done: REQ-005 TDD track (code, primary, high, 2026-12-12T02:58:50Z)
- Tests run: REQ-005: src/scanner/test/osv.test.mjs, 20 passed (2026-12-12T02:58:50Z)
- In progress: REQ-007 TDD track (2026-12-12T02:58:50Z)
- In progress: REQ-005 improve cycle 1 (2026-12-12T02:59:15Z)
- In progress: REQ-006 improve cycle 1 (2026-12-12T02:59:15Z)
- Rework: REQ-005 (OSV client): endless paging and unchecked record ids and aliases, from the improve review (2026-12-12T03:04:43Z)
- Rework: REQ-006 (advisory findings): a MALICIOUS label blocks alone and GIT ranges give a hash as the fix, from the improve review (2026-12-12T03:04:43Z)
- RED: REQ-005 REQ-006 review rework (2026-12-12T03:04:43Z)
- GREEN: REQ-005 REQ-006 review rework (2026-12-12T03:04:44Z)
- Done: REQ-005 REQ-006 review rework (code, inline, none, 2026-12-12T03:04:44Z)
- Tests run: REQ-005: src/scanner/test/osv.test.mjs, src/scanner/test/known-vulnerability.test.mjs, full suite 143 passed (2026-12-12T03:04:44Z)
- Improve: REQ-005: cycle 1: a dedupe loop and a dead fallback: build the map in one step: suite pass (2026-12-12T03:04:47Z)
- Improve: REQ-006: cycle 1: a second copy of the package key: import keyOf from the client: suite pass (2026-12-12T03:04:47Z)
- Done: REQ-005 improve cycle 1 (code, primary, medium, 2026-12-12T03:04:47Z)
- Done: REQ-006 improve cycle 1 (code, primary, medium, 2026-12-12T03:04:47Z)
- RED: REQ-007 TDD track (2026-12-12T03:05:25Z)
- GREEN: REQ-007 TDD track (2026-12-12T03:05:26Z)
- Done: REQ-007 TDD track (code, primary, high, 2026-12-12T03:05:26Z)
- Tests run: REQ-007: src/scanner/test/score.test.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs, 57 passed (2026-12-12T03:05:26Z)
- Deviation: REQ-007: the CLI call count test now expects 4 calls, one of them an OSV batch (2026-12-12T03:05:26Z)
- In progress: REQ-007 improve cycle 1 (2026-12-12T03:05:28Z)
- Improve: REQ-007: cycle 1: two copies of the Advisory type: import it from the score module: suite pass (2026-12-12T03:05:40Z)
- Done: REQ-007 improve cycle 1 (code, primary, medium, 2026-12-12T03:05:43Z)
- In progress: U5 living docs (2026-12-12T03:05:48Z)
- RED: U5 living docs (2026-12-12T03:05:48Z)
- GREEN: U5 living docs (2026-12-12T03:06:36Z)
- Done: U5 living docs (docs, inline, none, 2026-12-12T03:06:36Z)
- Tests run: full suite: npm test, 143 passed (2026-12-12T03:06:40Z)
- Complete: P2 (2026-12-12T03:06:40Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T03:06:40Z` |
| End | `2026-12-12T03:08:47Z` |
| Wall clock | `2` |
| Wall clock (s) | `127` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: inline, 28 added lines in 5 docs, 0 changes, prose-check exit 0 (2026-12-12T03:08:28Z)
- Tests run: clean clone: npm test, 143 passed, baseline check no new failures (2026-12-12T03:08:47Z)
- Complete: P3 (2026-12-12T03:08:47Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T03:08:47Z` |
| End | `2026-12-12T03:10:39Z` |
| Wall clock | `1` |
| Wall clock (s) | `112` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1, the P2 review rework of REQ-005 and REQ-006 (2026-12-12T03:09:09Z)
- Complete: P4 (2026-12-12T03:09:09Z)

- P4 closed: 2026-12-12T03:10:39Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `18` |
| Total wall clock (s) | `1135` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `1` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
- CI duration: 19s (run 48923493011, 2026-12-12T03:10:53Z)
- Merged: PR #2 (2026-12-12T03:10:39Z)
