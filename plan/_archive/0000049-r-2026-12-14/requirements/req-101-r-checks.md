---
title: "Requirement: REQ-101 - R checks"
summary: "R packages get CRAN advisories, a hash info finding, and pkg:cran SBOM entries."
status: "active"
version: "0.31.0"
---
# Requirement: REQ-101 - R checks

**Feature:** 0000049-r
**Source:** US-097
**Priority:** must-have

## User Story

As a repo owner, I see CRAN advisories and `pkg:cran` SBOM entries for R packages.

## Functional Requirements
- The OSV query names ecosystem `CRAN` for an R record.
- The hash check gives an R record with no resolved URL a 0-point info finding.
- The SBOM writes `pkg:cran/name@version` URLs.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given an R record
  - When the OSV query builds
  - Then it names ecosystem `CRAN`, and the check serves `cran`
- [ ] AC-2: Hash
  - Given an R record with no integrity
  - When the hash check runs
  - Then it gives a 0-point info finding
- [ ] AC-3: SBOM
  - Given a record named `commonmark` at 0.2
  - When the SBOM writes
  - Then its URL reads `pkg:cran/commonmark@0.2`

## Dependencies
- REQ-100 for the records.
