---
title: "Requirement: REQ-130 - Elixir checks"
summary: "The licence and maintenance checks serve Hex packages from the hex.pm API."
status: "active"
version: "0.49.0"
---
# Requirement: REQ-130 - Elixir checks

**Feature:** 0000066-hex-registry-checks
**Source:** US-126
**Priority:** must-have

## User Story

As a Elixir project owner, I see licence and maintenance findings for Hex packages.

## Functional Requirements
- A hex.pm client reads the package of each Hex package once per scan.
- The licence check judges the `meta.licenses` entries, joined by `AND`.
- The maintenance check warns on a retired version, and reads Scorecard for a GitHub repo.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a Hex package whose hex.pm record lists licences
  - When the licence check runs
  - Then it judges those licences joined by `AND`
- [ ] AC-2: Retired
  - Given a locked version that its owner retired
  - When the maintenance check runs
  - Then it gives a warn with the reason "version retired on Hex"
- [ ] AC-3: Failed read
  - Given a hex.pm read that fails
  - When both checks run
  - Then the licence check gives no finding and the maintenance check gives an info finding
  - And a git package gives no finding from either check

## Dependencies
- None.
