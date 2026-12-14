---
title: "Requirement: REQ-103 - Haskell checks"
summary: "Haskell packages get Hackage advisories, a hash info finding, and pkg:hackage SBOM entries."
status: "active"
version: "0.32.0"
---
# Requirement: REQ-103 - Haskell checks

**Feature:** 0000050-haskell
**Source:** US-099
**Priority:** must-have

## User Story

As a repo owner, I see Hackage advisories and `pkg:hackage` SBOM entries for Haskell packages.

## Functional Requirements
- The OSV query names ecosystem `Hackage` for a Haskell record.
- The hash check gives a Haskell record with no resolved URL a 0-point info finding.
- The SBOM writes `pkg:hackage/name@version` URLs.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given a Haskell record
  - When the OSV query builds
  - Then it names ecosystem `Hackage`, and the check serves `hackage`
- [ ] AC-2: Hash
  - Given a Haskell record with no integrity
  - When the hash check runs
  - Then it gives a 0-point info finding
- [ ] AC-3: SBOM
  - Given a record named `aeson` at 2.0.0.0
  - When the SBOM writes
  - Then its URL reads `pkg:hackage/aeson@2.0.0.0`

## Dependencies
- REQ-102 for the records.
