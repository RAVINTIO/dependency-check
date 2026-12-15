---
title: "Requirement: REQ-121 - Go checks"
summary: "The licence and maintenance checks serve Go modules from the deps.dev version API."
status: "active"
version: "0.41.0"
---
# Requirement: REQ-121 - Go checks

**Feature:** 0000056-go-registry-checks
**Source:** US-117
**Priority:** must-have

## User Story

As a Go project owner, I see licence and maintenance findings for Go modules.

## Functional Requirements
- A deps.dev client reads each Go module version once per scan.
- The licence check judges the deps.dev licences, joined by `AND`.
- The maintenance check warns on a deprecated version and reads Scorecard for a GitHub source repo.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a Go module whose deps.dev version lists licences
  - When the licence check runs
  - Then it judges those licences joined by `AND`
- [ ] AC-2: Deprecated
  - Given a Go module version that deps.dev marks deprecated
  - When the maintenance check runs
  - Then it gives a warn with the reason "version deprecated on its registry"
- [ ] AC-3: Failed read
  - Given a deps.dev read that fails
  - When both checks run
  - Then the licence check gives no finding and the maintenance check gives an info finding

## Dependencies
- None.
