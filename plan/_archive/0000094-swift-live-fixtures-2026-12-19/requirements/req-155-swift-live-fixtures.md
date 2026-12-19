---
title: "Requirement: REQ-155 - Swift deps.dev fallback and live fixtures"
summary: "Read Swift repo stats from deps.dev when GitHub fails, and replay live reads offline."
status: "active"
version: "0.72.0"
---
# Requirement: REQ-155 - Swift deps.dev fallback and live fixtures

**Feature:** 0000094-swift-live-fixtures
**Source:** US-151
**Priority:** must-have

## User Story

As a Swift project owner, I get reputation findings when the GitHub API refuses the scanner.

## Functional Requirements
- The Swift stats client reads deps.dev after a thrown GitHub read.
- A recorder writes live deps.dev Swift reads to a fixture, and a test replays it.

## Acceptance Criteria
- [ ] AC-1: Fallback
  - Given a Swift repo whose GitHub read throws
  - When the Swift client reads its stats
  - Then it gives the deps.dev stars, forks, and earliest Go publish time
- [ ] AC-2: No fallback
  - Given a GitHub read that answers, or answers 404
  - When the Swift client reads its stats
  - Then it sends no deps.dev read
  - And when deps.dev also has nothing, the GitHub error stands
- [ ] AC-3: Live replay
  - Given a fixture that the recorder wrote from live deps.dev reads
  - When the test replays it offline through the real client and the reputation check
  - Then each recorded repo gives its recorded stars, forks, and age

## Dependencies
- None.
