---
title: "Requirement: REQ-145 - CRAN direct"
summary: "Read CRAN DESCRIPTION files from CRAN first, with the r-hub mirror as a fallback."
status: "active"
version: "0.63.0"
---
# Requirement: REQ-145 - CRAN direct

**Feature:** 0000083-cran-direct
**Source:** US-141
**Priority:** must-have

## User Story

As an R project owner, I see licence data from CRAN itself, and a warn on a package that CRAN archived.

## Functional Requirements
- The CRAN client reads CRAN first and the r-hub mirror second.
- A package that CRAN archived reads as yanked.

## Acceptance Criteria
- [ ] AC-1: Current version
  - Given a package pinned to the version CRAN serves
  - When the licence check runs
  - Then the licence comes from CRAN
  - And the client sends no mirror request
- [ ] AC-2: Older version or failed read
  - Given a package pinned to an older version, or a CRAN read that fails
  - When the licence check runs
  - Then the licence comes from the mirror
- [ ] AC-3: Archived package
  - Given a package that CRAN answers 404 for and the mirror serves
  - When the maintenance check runs
  - Then it warns `package archived on CRAN`

## Dependencies
- None.
