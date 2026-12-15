---
title: "Requirement: REQ-135 - CRAN and Bioconductor checks"
summary: "Give CRAN and Bioconductor packages licence and maintenance findings from their DESCRIPTION files."
status: "active"
version: "0.54.0"
---
# Requirement: REQ-135 - CRAN and Bioconductor checks

**Feature:** 0000074-cran-registry-checks
**Source:** US-131
**Priority:** must-have

## User Story

As an R project owner, I see licence and maintenance findings for each CRAN and Bioconductor package.

## Functional Requirements
- A release-data client reads the DESCRIPTION file of each CRAN and Bioconductor record.
- The licence check maps R licence text to SPDX before it judges it.
- The licence and maintenance checks serve the `cran` and `bioconductor` ecosystems.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a CRAN record whose DESCRIPTION reads `GPL (>= 2)`
  - When the licence check runs
  - Then it judges `GPL-2.0-or-later` and warns
  - And a renv `License` field of `MIT + file LICENSE` passes as `MIT`
- [ ] AC-2: Maintenance
  - Given a Bioconductor record whose `BugReports` links an archived GitHub repo
  - When the maintenance check runs
  - Then it warns
- [ ] AC-3: Failed read
  - Given a mirror read that fails
  - When both checks run
  - Then the maintenance check gives an `info` finding
  - And the licence check gives none

## Dependencies
- None.
