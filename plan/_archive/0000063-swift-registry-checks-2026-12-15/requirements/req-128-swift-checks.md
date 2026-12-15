---
title: "Requirement: REQ-128 - Swift checks"
summary: "The licence and maintenance checks serve Swift pins from the deps.dev project API."
status: "active"
version: "0.47.0"
---
# Requirement: REQ-128 - Swift checks

**Feature:** 0000063-swift-registry-checks
**Source:** US-124
**Priority:** must-have

## User Story

As a Swift project owner, I see licence and maintenance findings for GitHub pins.

## Functional Requirements
- A Swift client reads the deps.dev project of each `github.com/owner/repo` pin through the shared project client.
- The licence check judges the project licence.
- The maintenance check reads the Scorecard of the same project record.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a Swift pin whose deps.dev project lists a licence
  - When the licence check runs
  - Then it judges that licence
- [ ] AC-2: Scorecard
  - Given a Swift pin whose project Scorecard marks the repo archived
  - When the maintenance check runs
  - Then it gives the archived warn from one project read
- [ ] AC-3: Failed read
  - Given a deps.dev read that fails
  - When both checks run
  - Then the licence check gives no finding and the maintenance check gives an info finding
  - And a pin on another host gives no finding from either check

## Dependencies
- None.
