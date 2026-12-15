---
title: "Requirement: REQ-112 - Bioconductor identity"
summary: "Bioconductor records carry pkg:bioconductor URLs and the R integrity finding."
status: "active"
version: "0.36.0"
---
# Requirement: REQ-112 - Bioconductor identity

**Feature:** 0000068-bioconductor-packages
**Source:** US-108
**Priority:** must-have

## User Story

As an SBOM reader, I see Bioconductor packages with `pkg:bioconductor` URLs.

## Functional Requirements
- The SBOM purl type for `bioconductor` reads `bioconductor`.
- The integrity check gives Bioconductor records the info finding that CRAN records get.

## Acceptance Criteria
- [ ] AC-1: SBOM URL
  - Given a Bioconductor record
  - When the SBOM writes it
  - Then its purl starts with `pkg:bioconductor/`
- [ ] AC-2: Integrity
  - Given a Bioconductor record with no archive hash
  - When the integrity check runs
  - Then it gives an info finding with 0 points
- [ ] AC-3: Local scan
  - Given a folder with an `renv.lock` that holds Bioconductor records
  - When the scan runs
  - Then the report holds them with ecosystem `bioconductor`

## Dependencies
- REQ-111.
