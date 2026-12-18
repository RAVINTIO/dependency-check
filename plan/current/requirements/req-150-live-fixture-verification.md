---
title: "Requirement: REQ-150 - Live fixture verification"
summary: "Record live deps.dev Go reads as fixtures and replay them in tests."
status: "active"
version: "0.68.0"
---
# Requirement: REQ-150 - Live fixture verification

**Feature:** 0000088-live-fixture-verification
**Source:** US-146
**Priority:** must-have

## User Story

As a maintainer, I rerun one script to record live Go reads, and the suite proves the client still parses them.

## Functional Requirements
- A recorder script reads live deps.dev Go bodies and writes one fixture file.
- A replay test runs the fixture through the real Go stats client and reputation check.

## Acceptance Criteria
- [ ] AC-1: Recorder
  - Given three Go module names
  - When the maintainer runs the recorder
  - Then it writes one fixture with the record time, each source URL, and only the fields the client reads
- [ ] AC-2: Replay
  - Given the committed fixture
  - When the suite runs offline
  - Then the Go stats client gives each module's first publish time from the live body
  - And a module inside the young window reads its live stars and forks and gets no no-stars finding
- [ ] AC-3: Swift
  - Given that `api.github.com` answers 403 from this session
  - When the row closes
  - Then the ADR records the reason

## Dependencies
- None.
