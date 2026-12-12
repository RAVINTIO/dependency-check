---
title: "Requirement: REQ-030 - typosquat rules"
summary: "Warn on an unscoped name one edit from a popular name, or equal to it without separators."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-030 - typosquat rules

**Feature:** 0000005-name-traps
**Source:** US-030
**Priority:** must-have

## User Story

As a repo owner, I see a warn for a name one edit from a popular package, so that I catch a mistyped install.

## Functional Requirements
- `nearMiss(name, popular)` in `lib/checks/name-traps.mjs` returns the popular name that the given name imitates, or null.
- A name on the full list, a scoped name, or a name under 4 characters never matches.
- A match is one insert, delete, change, or swap of two neighbours from a `top` name. The `top` name must also hold 4 or more characters.
- A match is also the same text as a `top` name once both drop every `-`, `_`, and `.`.
- A match gives a `warn` finding worth 40 points. The reason names the popular package.
- Git, `file:`, `link:`, and bundled entries get no typosquat finding.
- A list failure gives a 0-point info finding that starts with `popular package list unavailable`.

## Acceptance Criteria
- [ ] AC-1: One edit
  - Given `expresss`, `reqeust`, and `lodahs` with `express`, `request`, and `lodash` on the list
  - When the check runs
  - Then each gets a `warn` finding worth 40 points that names its popular package
- [ ] AC-2: Separators
  - Given `crossenv` with `cross-env` on the list
  - When the check runs
  - Then it gets the same `warn` finding
- [ ] AC-3: No false match
  - Given `preact` and `react` both on the list, a scoped name, and a 3-letter name
  - When the check runs
  - Then none gets a typosquat finding

## Dependencies
- REQ-029.
