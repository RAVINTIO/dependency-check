---
title: "Requirement: REQ-136 - Hackage checks"
summary: "Give Hackage packages licence and maintenance findings from their cabal files."
status: "active"
version: "0.55.0"
---
# Requirement: REQ-136 - Hackage checks

**Feature:** 0000075-hackage-registry-checks
**Source:** US-132
**Priority:** must-have

## User Story

As a Haskell project owner, I see licence and maintenance findings for each Hackage package.

## Functional Requirements
- A release-data client reads the cabal file and the preferred versions of each Hackage record.
- The licence check maps Cabal licence names to SPDX before it judges them.
- The licence and maintenance checks serve the `hackage` ecosystem.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a Hackage record whose cabal file reads `license: GPL-3`
  - When the licence check runs
  - Then it judges `GPL-3.0-only` and warns
  - And `BSD3` passes as `BSD-3-Clause`
- [ ] AC-2: Maintenance
  - Given a Hackage version that the `preferred` JSON lists as deprecated
  - When the maintenance check runs
  - Then it warns
- [ ] AC-3: Failed read
  - Given a Hackage read that fails
  - When both checks run
  - Then the maintenance check gives an `info` finding
  - And the licence check gives none

## Dependencies
- None.
