---
title: "Build Log - 0000003-exploit-priority"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000003-exploit-priority

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000003-exploit-priority` |
| Pipeline start | `2026-12-12T08:47:49Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T08:47:49Z` |
| End | `2026-12-12T08:49:51Z` |
| Wall clock | `2` |
| Wall clock (s) | `122` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Baseline: clean clone npm test started, output in the scratchpad file baseline3.txt (2026-12-12T08:48:01Z)
- Baseline: clean-clone npm test, 143 passed, 0 failed (2026-12-12T08:48:52Z)
- Backlog 0000021: pulled in. The row adds more advisory data calls, and the cap serves them. (2026-12-12T08:48:52Z)
- Backlog 0000013: left. Lockfile v1 support does not serve this row. (2026-12-12T08:48:52Z)
- Backlog 0000015: left. Report file mode does not serve this row. (2026-12-12T08:48:52Z)
- Backlog 0000017: left. The lockfile body cap does not serve this row. (2026-12-12T08:48:52Z)

P0 exchange (problem): Q: What must this row add? / A: Advisory weight uses the EPSS score and the CISA KEV list, and a finding flags a fix that needs a breaking upgrade. Source: north-star area 2 and roadmap row 3.

P0 exchange (integrations): Q: Which sources? / A: The FIRST EPSS API at `api.first.org` and the CISA KEV catalogue from CISA's own GitHub repo `cisagov/kev-data`. Source: north-star tip to reuse public feeds, and the session network.

P0 exchange (calls): Q: How to keep the call count low? / A: One EPSS call per 100 unique CVEs and one KEV download per run. A run-wide cache serves repeats across repos. Source: good practice.

P0 exchange (policy): Q: How do EPSS and KEV change a finding? / A: A KEV-listed advisory blocks with at least 80 points. EPSS of 0.5 or more adds 30 points, and 0.1 or more adds 15. Malware findings stay at 100. Source: north-star allow, warn, or block rule, ADR to follow.

P0 exchange (breaking): Q: What counts as a breaking upgrade? / A: The lowest fix has a higher major version. Under major 0, a higher minor version counts too. The advisory gains `breakingFix`. Source: semver rules.

P0 exchange (failure): Q: What if EPSS or KEV fails? / A: The advisory findings keep their OSV weight. Each package version with advisories gets one info finding that names the gap, and the scan goes on. Source: good practice, with OSV staying the primary source.

P0 exchange (data): Q: Does the report shape change? / A: The `advisory` object gains `cves`, `epss`, `kev`, and `breakingFix`. The change is additive, so `schemaVersion` stays 1. Source: ADR-0006 and CLAUDE.md hard limit 3.

P0 exchange (NFR): Q: What targets apply? / A: Each EPSS and KEV call times out after 30 seconds. Scoring 1,000 package versions with fake feeds takes under 2 seconds. At most 8 OSV record fetches run at once. Source: prior NFRs and backlog 0000021.

P0 exchange (decomposition): Q: Does the row fit 8 points? / A: Exploit data clients M, exploit weighting S, scan wiring and reports S, fetch cap S: 5 points. Source: `releaseSize` medium.

P0 exchange (version): Q: Which version? / A: 0.3.0, a minor bump from 0.2.0. Source: run-start output.

Scope Lock (happy path): The scan looks up EPSS and KEV for each advisory CVE. The report shows the weighted decision and any breaking fix. [source: agent]

Scope Lock (first-run path): The caches start empty in each run and need no stored state. [source: agent]

Scope Lock (error path): An EPSS or KEV failure leaves the OSV weight in place and adds an info finding, and the scan goes on. [source: agent]

Scope Lock (cross-session continuity): Exploit data lives in memory only, so a rerun repeats the lookups. [source: agent]

Scope Lock complete. All four scenario paths captured.
- Design confirmed: agent (2026-12-12T08:49:45Z)
- Run speed: standard (2026-12-12T08:49:45Z)
- Complete: P0 (2026-12-12T08:49:51Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T08:49:51Z` |
| End | `2026-12-12T08:51:37Z` |
| Wall clock | `1` |
| Wall clock (s) | `106` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Consistency check: clean (2026-12-12T08:51:37Z)
- Complete: P1 (2026-12-12T08:51:37Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T08:51:37Z` |
| End | `2026-12-12T09:25:44Z` |
| Wall clock | `34` |
| Wall clock (s) | `2047` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `4` |
| MCP calls | `0` |
| Parallel task batches | `2` |
| Notes | `none` |
- In progress: U1 limit (2026-12-12T08:51:51Z)
- RED: U1 limit (2026-12-12T08:51:51Z)
- GREEN: U1 limit (2026-12-12T08:51:52Z)
- Done: U1 limit (code, inline, none, 2026-12-12T08:51:52Z)
- Tests run: REQ-009: src/scanner/test/limit.test.mjs, 3 passed (2026-12-12T08:51:52Z)
- In progress: REQ-008 TDD track (2026-12-12T08:52:00Z)
- In progress: REQ-009 TDD track (2026-12-12T08:52:00Z)
- RED: REQ-009 TDD track (2026-12-12T08:55:17Z)
- GREEN: REQ-009 TDD track (2026-12-12T08:55:18Z)
- Done: REQ-009 TDD track (code, primary, high, 2026-12-12T08:55:18Z)
- Tests run: REQ-009: src/scanner/test/known-vulnerability.test.mjs, src/scanner/test/limit.test.mjs, 51 passed (2026-12-12T08:55:18Z)
- Deviation: REQ-009: the req-006 AC-2 test expects the 4 new advisory fields (2026-12-12T08:55:18Z)
- In progress: REQ-009 improve cycle 1 (2026-12-12T08:55:18Z)
- RED: REQ-008 TDD track (2026-12-12T08:55:23Z)
- GREEN: REQ-008 TDD track (2026-12-12T08:55:24Z)
- Done: REQ-008 TDD track (code, primary, high, 2026-12-12T08:55:24Z)
- Tests run: REQ-008: src/scanner/test/epss.test.mjs, src/scanner/test/kev.test.mjs, 31 passed (2026-12-12T08:55:24Z)
- In progress: REQ-008 improve cycle 1 (2026-12-12T08:55:24Z)
- In progress: REQ-010 TDD track (2026-12-12T08:55:24Z)
- Rework: REQ-009 (U1 limit): workers keep starting calls after one rejects, from the improve review (2026-12-12T08:57:41Z)
- Rework: REQ-009 (exploit weighting): the reason rounds an EPSS score up to a bonus step it misses, from the improve review (2026-12-12T08:57:41Z)
- RED: REQ-008 REQ-009 review rework (2026-12-12T08:57:41Z)
- GREEN: REQ-008 REQ-009 review rework (2026-12-12T08:57:53Z)
- Done: REQ-008 REQ-009 review rework (code, inline, none, 2026-12-12T08:57:53Z)
- Tests run: REQ-009: limit, known-vulnerability, epss, and kev tests, 85 passed (2026-12-12T08:57:53Z)
- Deviation: REQ-009: the EPSS 0.0999 test now expects the text 0.09 (2026-12-12T08:57:53Z)
- Improve: REQ-008: cycle 1: no change worth making: suite pass (2026-12-12T08:57:53Z)
- Improve: REQ-009: cycle 1: a record with a non-list aliases value: read it as no aliases: suite pass (2026-12-12T08:57:53Z)
- Done: REQ-008 improve cycle 1 (code, primary, medium, 2026-12-12T08:57:53Z)
- Done: REQ-009 improve cycle 1 (code, primary, medium, 2026-12-12T08:57:53Z)
- RED: REQ-010 TDD track (2026-12-12T09:25:10Z)
- GREEN: REQ-010 TDD track (2026-12-12T09:25:11Z)
- Done: REQ-010 TDD track (code, primary, high, 2026-12-12T09:25:11Z)
- Tests run: REQ-010: src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs, full suite 212 passed (2026-12-12T09:25:11Z)
- Deviation: REQ-010: two OSV fake call counts in scan.test.mjs rose by 2, one EPSS call and one KEV download (2026-12-12T09:25:11Z)
- In progress: REQ-010 improve cycle 1 (2026-12-12T09:25:11Z)
- Improve: REQ-010: cycle 1: no change worth making: suite pass (2026-12-12T09:25:11Z)
- Done: REQ-010 improve cycle 1 (code, primary, medium, 2026-12-12T09:25:11Z)
- In progress: U5 living docs (2026-12-12T09:25:11Z)
- RED: U5 living docs (2026-12-12T09:25:11Z)
- GREEN: U5 living docs (2026-12-12T09:25:43Z)
- Done: U5 living docs (docs, inline, none, 2026-12-12T09:25:43Z)
- Tests run: full suite: npm test, 212 passed (2026-12-12T09:25:44Z)
- Complete: P2 (2026-12-12T09:25:44Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:25:44Z` |
| End | `2026-12-12T09:27:33Z` |
| Wall clock | `1` |
| Wall clock (s) | `109` |
| Model tier | primary |
| Skills loaded | ravintio-validate-and-accept |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Docs edit pass: inline, 26 added lines in 5 docs, 0 changes, prose-check exit 0 (2026-12-12T09:27:06Z)
- Tests run: clean clone: npm test, 212 passed, baseline check no new failures (2026-12-12T09:27:33Z)
- Complete: P3 (2026-12-12T09:27:33Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T09:27:33Z` |
| End | `2026-12-12T09:27:46Z` |
| Wall clock | `0` |
| Wall clock (s) | `13` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Self-corrections: 1, the P2 review rework of REQ-009 (2026-12-12T09:27:46Z)
- Complete: P4 (2026-12-12T09:27:46Z)

---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `39` |
| Total wall clock (s) | `2397` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `1` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `1` |
| Phases skipped | `none` |
