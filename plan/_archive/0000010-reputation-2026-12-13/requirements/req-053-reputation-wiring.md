---
title: "Requirement: REQ-053 - reputation wiring"
summary: "Wire the reputation check into every scan, with a flag that turns it off."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-053 - reputation wiring

**Feature:** 0000010-reputation
**Source:** US-048
**Priority:** must-have

## User Story

As a repo owner, I can turn the lookups off with `--no-reputation`.

## Functional Requirements
- `runScan` adds the check after the capability diff check. Search calls go through `osvFetch` with no token.
- `runScan` takes `reputation`, true by default. `--no-reputation` sets it to false.
- The docs list the rules, the points, and the flag.

## Acceptance Criteria
- [ ] AC-1: Calls
  - Given a token scan with one young package
  - When the scan runs
  - Then 1 search call goes through `osvFetch`, with no Authorization header
- [ ] AC-2: Flag
  - Given `reputation: false`
  - When the scan runs
  - Then no search call goes out
- [ ] AC-3: Report
  - Given a young package with both signs
  - When the scan runs
  - Then the report shows 2 `reputation` warns worth 10 points each

## Dependencies
- REQ-051 and REQ-052.
