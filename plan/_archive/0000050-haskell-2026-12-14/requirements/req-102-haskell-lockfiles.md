---
title: "Requirement: REQ-102 - Haskell lockfiles"
summary: "cabal.project.freeze and stack.yaml.lock parse into package records."
status: "active"
version: "0.32.0"
---
# Requirement: REQ-102 - Haskell lockfiles

**Feature:** 0000050-haskell
**Source:** US-098
**Priority:** must-have

## User Story

As a repo owner, I see each package pinned in `cabal.project.freeze` or `stack.yaml.lock` scanned.

## Functional Requirements
- Each freeze version pin gives one record. Flag and `installed` items give none.
- Each Stack Hackage or git entry gives one record. A git entry resolves to its commit.
- No record reads direct, and the lockfile entry notes what the file omits.

## Acceptance Criteria
- [ ] AC-1: Freeze records
  - Given a freeze file with pins, flag items, and an `installed` item
  - When it parses
  - Then each pin gives one record, and the other items give none
- [ ] AC-2: Stack records
  - Given a Stack lockfile with Hackage and git entries
  - When it parses
  - Then each gives one record, the git entry resolves to its commit, and a note names the snapshot gap
- [ ] AC-3: Refusal
  - Given a freeze item in another form, or a Stack Hackage value with no version
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
