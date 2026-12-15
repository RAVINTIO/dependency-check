---
title: "Requirement: REQ-122 - Rust checks"
summary: "The licence and maintenance checks serve crates from the deps.dev version API."
status: "active"
version: "0.42.0"
---
# Requirement: REQ-122 - Rust checks

**Feature:** 0000057-rust-registry-checks
**Source:** US-118
**Priority:** must-have

## User Story

As a Rust project owner, I see licence and maintenance findings for crates.

## Functional Requirements
- A deps.dev client reads each crate version once per scan.
- The licence check judges the deps.dev licences, joined by `AND`.
- The maintenance check warns on a deprecated version and reads Scorecard for a GitHub source repo.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a crate whose deps.dev version lists licences
  - When the licence check runs
  - Then it judges those licences joined by `AND`
- [ ] AC-2: Deprecated
  - Given a yanked crate version, which deps.dev marks deprecated
  - When the maintenance check runs
  - Then it gives a warn with the reason "version deprecated on its registry", which covers a yanked crate
- [ ] AC-3: Failed read
  - Given a deps.dev read that fails
  - When both checks run
  - Then the licence check gives no finding and the maintenance check gives an info finding

## Dependencies
- None.
