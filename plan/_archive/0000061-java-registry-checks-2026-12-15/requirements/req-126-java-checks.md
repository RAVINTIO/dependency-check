---
title: "Requirement: REQ-126 - Java checks"
summary: "The licence and maintenance checks serve Maven packages from the deps.dev version API."
status: "active"
version: "0.46.0"
---
# Requirement: REQ-126 - Java checks

**Feature:** 0000061-java-registry-checks
**Source:** US-122
**Priority:** must-have

## User Story

As a Java project owner, I see licence and maintenance findings for Maven packages.

## Functional Requirements
- A deps.dev client reads each Maven package version once per scan.
- The licence check judges the deps.dev licences, joined by `AND`.
- The maintenance check warns on a deprecated version and reads Scorecard for a GitHub source repo.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a Maven package whose deps.dev version lists licences
  - When the licence check runs
  - Then it judges those licences joined by `AND`
- [ ] AC-2: Deprecated
  - Given a Maven package version that its owner marked deprecated
  - When the maintenance check runs
  - Then it gives a warn with the reason "version deprecated on its registry"
- [ ] AC-3: Failed read
  - Given a deps.dev read that fails
  - When both checks run
  - Then the licence check gives no finding and the maintenance check gives an info finding

## Dependencies
- None.
