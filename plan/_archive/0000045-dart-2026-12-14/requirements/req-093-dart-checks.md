---
title: "Requirement: REQ-093 - Dart checks"
summary: "Dart packages get Pub advisories and pkg:pub SBOM entries."
status: "active"
version: "0.27.0"
---
# Requirement: REQ-093 - Dart checks

**Feature:** 0000045-dart
**Source:** US-089
**Priority:** must-have

## User Story

As a repo owner, I see Pub advisories, hash results, and `pkg:pub` SBOM entries for Dart packages.

## Functional Requirements
- The OSV query names ecosystem `Pub` for a Dart record.
- The known-vulnerability check serves `pub`.
- The SBOM writes `pkg:pub/name@version` URLs.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given a Dart record
  - When the OSV query builds
  - Then it names ecosystem `Pub`
- [ ] AC-2: Served
  - Given the known-vulnerability check
  - When its ecosystems list reads
  - Then it names `pub`
- [ ] AC-3: SBOM
  - Given a record named `http` at 0.12.0
  - When the SBOM writes
  - Then its URL reads `pkg:pub/http@0.12.0`

## Dependencies
- REQ-092 for the records.
