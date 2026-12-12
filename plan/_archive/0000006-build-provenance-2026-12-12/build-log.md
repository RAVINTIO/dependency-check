---
title: "Build Log - 0000006-build-provenance"
summary: "Working record of the pipeline run, maintained by the orchestrator."
---
# Build Log - 0000006-build-provenance

> Created at discovery (P0). Appended by the orchestrator at each phase boundary. Survives session changes.

## Header

| Field | Value |
|-------|-------|
| Feature ID | `0000006-build-provenance` |
| Pipeline start | `2026-12-12T15:10:09Z` |
| Tool | `claude-code` |
| Primary model | `primary tier` |
| Cheaper model | `cheaper tier` |
| Run speed | `standard` |

---

## Phase Log

### P0: Discovery

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:10:09Z` |
| End | `2026-12-12T15:13:46Z` |
| Wall clock | `3` |
| Wall clock (s) | `217` |
| Model tier | primary |
| Skills loaded | ravintio-north-star, ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- P0 exchange (problem): Q: What must this row add? / A: Verified npm provenance for each registry package, and a flag when a version drops it. Source: north-star area 1. (2026-12-12T15:13:05Z)
- P0 exchange (split): Q: Does the row fit 8 points? / A: No. Provenance fills 8 points, so the tarball-to-source diff moves to row 0000033. Source: releaseSize medium. (2026-12-12T15:13:05Z)
- P0 exchange (trust): Q: What proves a bundle? / A: The DSSE signature, the chain to an embedded Fulcio root, and the Rekor timestamp. Source: Sigstore bundle spec and the prototype. (2026-12-12T15:13:05Z)
- P0 exchange (binding): Q: What ties a bundle to the lockfile? / A: The subject purl and sha512 must match the entry. The SAN repo must match the provenance repo. Source: good practice. (2026-12-12T15:13:05Z)
- P0 exchange (policy): Q: How do the rules score? / A: Forgery blocks with 100 or 80. Trust gaps and a dropped attestation warn with 40. Source: north-star allow, warn, or block rule. (2026-12-12T15:13:05Z)
- P0 exchange (absence): Q: Does a package without provenance warn? / A: No. Most packages lack it. Only a drop after an earlier attested version warns. Source: good practice. (2026-12-12T15:13:05Z)
- P0 exchange (version): Q: Which version? / A: 0.6.0, a minor bump from 0.5.0. Source: run-start output. (2026-12-12T15:13:05Z)
- Scope Lock (happy path): The scan fetches each attested version's bundle once, verifies it, and gives an info finding when it passes. [source: agent] (2026-12-12T15:13:05Z)
- Scope Lock (first-run path): The caches start empty in each run, and the trust root ships in the code. [source: agent] (2026-12-12T15:13:05Z)
- Scope Lock (error path): A lookup failure adds an info finding per attested version, and the scan goes on. [source: agent] (2026-12-12T15:13:05Z)
- Scope Lock (cross-session continuity): Bundles live in memory only, so a rerun repeats the lookups. [source: agent] (2026-12-12T15:13:05Z)
- Scope Lock complete. All four scenario paths captured. (2026-12-12T15:13:05Z)
- Design confirmed: agent (2026-12-12T15:13:44Z)
- Complete: P0 (2026-12-12T15:13:46Z)

### P1: Plan

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:13:46Z` |
| End | `2026-12-12T15:15:28Z` |
| Wall clock | `1` |
| Wall clock (s) | `102` |
| Model tier | primary |
| Skills loaded | ravintio-orchestrator |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Plan: REQ-033 to REQ-036, NFR-033 to NFR-036, R-041 to R-046, A-013, ADR-0017 proposed. consistency-check clean. (2026-12-12T15:15:28Z)
- Complete: P1 (2026-12-12T15:15:28Z)

### P2: Implement

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:15:28Z` |
| End | `2026-12-12T15:24:55Z` |
| Wall clock | `9` |
| Wall clock (s) | `567` |
| Model tier | primary |
| Skills loaded | ravintio-plan |
| Agents spawned | `3` |
| MCP calls | `0` |
| Parallel task batches | `2` |
| Notes | `none` |
- Done: U1 (code, primary, high, 2026-12-12T15:18:07Z)
- RED: U3 (code, 2026-12-12T15:18:07Z)
- RED: U4 (code, 2026-12-12T15:18:30Z)
- Done: U2 (code, primary, high, 2026-12-12T15:19:24Z)
- GREEN: U3 (code, 2026-12-12T15:19:31Z)
- Done: U3 (code, inline, high, 2026-12-12T15:19:32Z)
- GREEN: U4 (code, 2026-12-12T15:19:32Z)
- Done: U4 (code, inline, high, 2026-12-12T15:19:33Z)
- RED: U3 (code, 2026-12-12T15:20:36Z)
- GREEN: U3 (code, 2026-12-12T15:20:46Z)
- Rework: REQ-035 (U3): live data showed drop warns on backports and prereleases, so only stable versions of one release line count (2026-12-12T15:20:46Z)
- Done: U3 (code, inline, high, 2026-12-12T15:20:46Z)
- RED: U5 (docs, 2026-12-12T15:21:48Z)
- GREEN: U5 (docs, 2026-12-12T15:21:49Z)
- Done: U5 (docs, inline, none, 2026-12-12T15:21:49Z)
- RED: U2 (code, 2026-12-12T15:23:59Z)
- RED: U3 (code, 2026-12-12T15:23:59Z)
- GREEN: U2 (code, 2026-12-12T15:24:33Z)
- GREEN: U3 (code, 2026-12-12T15:24:33Z)
- Rework: REQ-035 (U3): the review found bundles with no GitHub signer or no statement repo passed as verified, so both now fail closed (2026-12-12T15:24:33Z)
- Done: U2 (code, inline, high, 2026-12-12T15:24:33Z)
- Done: U3 (code, inline, high, 2026-12-12T15:24:33Z)
- Rework: REQ-034 (U2): the SAN can name a reusable workflow, and the log entry was not tied to the leaf. The verifier reads Fulcio extensions and binds the body. (2026-12-12T15:24:37Z)
- Self-corrections: 3 (2026-12-12T15:24:55Z)
- Complete: P2 (2026-12-12T15:24:55Z)

### P3: Validate and Accept

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:24:55Z` |
| End | `2026-12-12T15:26:53Z` |
| Wall clock | `1` |
| Wall clock (s) | `118` |
| Model tier | primary |
| Skills loaded | ravintio-implement |
| Agents spawned | `1` |
| MCP calls | `0` |
| Parallel task batches | `1` |
| Notes | `none` |
- Docs edit pass: 8 docs, 12 changes, 2 cycles, prose-check exit 0. (2026-12-12T15:26:53Z)
- Complete: P3 (2026-12-12T15:26:53Z)

### P4: Ship

| Field | Value |
|-------|-------|
| Start | `2026-12-12T15:26:53Z` |
| End | `2026-12-12T15:28:17Z` |
| Wall clock | `1` |
| Wall clock (s) | `84` |
| Model tier | primary |
| Skills loaded | ravintio-ship |
| Agents spawned | `0` |
| MCP calls | `0` |
| Parallel task batches | `0` |
| Notes | `none` |
- Complete: P4 (2026-12-12T15:27:05Z)

- P4 closed: 2026-12-12T15:28:17Z
---

## Summary

| Metric | Value |
|--------|-------|
| Total phases completed | `5` |
| Total wall clock | `18` |
| Total wall clock (s) | `1088` |
| Total agents spawned | `4` |
| Total MCP calls | `0` |
| Phases using parallelism | `4` |
| Primary tier agent calls | `4` |
| Cheaper tier agent calls | `0` |
| Self-corrections | `3` |
| Phases skipped | `none` |
- CI duration: 10s (run 48991543740, 2026-12-12T15:28:57Z)
- Merged: PR #11 (2026-12-12T15:28:17Z)
