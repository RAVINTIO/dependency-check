---
title: "Requirement: REQ-129 - Dart checks"
summary: "The licence and maintenance checks serve hosted Dart packages from the pub.dev API."
status: "active"
version: "0.48.0"
---
# Requirement: REQ-129 - Dart checks

**Feature:** 0000064-dart-registry-checks
**Source:** US-125
**Priority:** must-have

## User Story

As a Dart project owner, I see licence and maintenance findings for hosted packages.

## Functional Requirements
- A pub.dev client reads the package and score of each hosted package once per scan.
- The licence check judges the `license:` tags, joined by `AND`.
- The maintenance check warns on a discontinued package or a retracted version, and reads Scorecard for a GitHub repo.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a hosted Dart package whose pub.dev score lists licence tags
  - When the licence check runs
  - Then it judges those licences joined by `AND`
- [ ] AC-2: Discontinued
  - Given a discontinued package or a retracted version
  - When the maintenance check runs
  - Then it gives a warn with the reason "package discontinued or version retracted on pub.dev"
- [ ] AC-3: Failed read
  - Given a pub.dev read that fails
  - When both checks run
  - Then the licence check gives no finding and the maintenance check gives an info finding
  - And a git package gives no finding from either check

## Dependencies
- None.
