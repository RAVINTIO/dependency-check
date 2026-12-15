---
title: "Requirement: REQ-111 - Bioconductor records"
summary: "Each Bioconductor package in renv.lock gives a record that OSV checks under Bioconductor."
status: "active"
version: "0.36.0"
---
# Requirement: REQ-111 - Bioconductor records

**Feature:** 0000068-bioconductor-packages
**Source:** US-107
**Priority:** must-have

## User Story

As an R project owner, I see each Bioconductor package as a record with OSV results.

## Functional Requirements
- `renv.lock` records from Bioconductor give records with ecosystem `bioconductor`.
- A `bioconductor` adapter carries the OSV ecosystem `Bioconductor` and reads no lockfile name.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given an `renv.lock` with a `Source: Bioconductor` record and a `BioCsoft` repository record
  - When the CRAN adapter parses it
  - Then both give records with ecosystem `bioconductor`
- [ ] AC-2: OSV query
  - Given a Bioconductor record
  - When the vulnerability check builds its query
  - Then the query names ecosystem `Bioconductor`
- [ ] AC-3: Commit URL
  - Given a record with a `git.bioconductor.org` URL and a hex commit
  - When it parses
  - Then `resolved` holds the commit URL

## Dependencies
- None.
