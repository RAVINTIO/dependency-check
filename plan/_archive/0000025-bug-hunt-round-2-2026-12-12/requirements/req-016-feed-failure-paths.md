---
title: "Requirement: REQ-016 - feed failure paths"
summary: "Try a failed EPSS or KEV feed once per run, parse scores strictly, and name a timeout as a timeout."
status: "active"
version: "0.3.2"
---
# Requirement: REQ-016 - feed failure paths

**Feature:** 0000025-bug-hunt-round-2
**Source:** US-016
**Priority:** must-have

## User Story

As a repo owner, a dead EPSS or KEV feed costs one attempt per run, so that the scan stays fast.

## Functional Requirements
- After KEV fails, each later `load()` in the run rejects with the same error and sends no request.
- After an EPSS batch fails, each later lookup in the run rejects with the same error and sends no request.
- A score or percentile string counts only when it is a plain decimal, such as `0.5`.
- A body read that fails reports the read error, such as `TimeoutError`, not invalid JSON.
- `kev.load()` returns a copy, so a caller can't change the cache.
- The client cancels every failure body and reads no body over 50,000,000 bytes.

## Acceptance Criteria
- [ ] AC-1: One attempt per run
  - Given KEV and EPSS hosts that return 500, and a scan of 3 repos
  - When the scan runs
  - Then each host gets one request, and every package version gets the info finding
- [ ] AC-2: Strict scores
  - Given EPSS rows with scores `"  "`, `"0x1"`, and `"1e0"`
  - When the client parses them
  - Then it drops each row
- [ ] AC-3: Timeout text
  - Given a host that sends headers and then stalls the body
  - When the timeout fires
  - Then the info finding names a timeout

## Dependencies
- None.
