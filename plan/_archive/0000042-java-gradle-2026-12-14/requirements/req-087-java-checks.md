---
title: "Requirement: REQ-087 - Java checks"
summary: "Java packages get Maven advisories and pkg:maven SBOM entries."
status: "active"
version: "0.24.0"
---
# Requirement: REQ-087 - Java checks

**Feature:** 0000042-java-gradle
**Source:** US-083
**Priority:** must-have

## User Story

As a repo owner, I see Maven advisories and `pkg:maven` SBOM entries for Java packages.

## Functional Requirements
- The OSV query names ecosystem `Maven` for a Java record.
- The known-vulnerability check serves `maven`.
- The SBOM writes `pkg:maven/group/artifact` URLs.

## Acceptance Criteria
- [ ] AC-1: Ecosystem
  - Given a Java record
  - When the OSV query builds
  - Then it names ecosystem `Maven`
- [ ] AC-2: Served
  - Given the known-vulnerability check
  - When its ecosystems list reads
  - Then it names `maven`
- [ ] AC-3: SBOM
  - Given a record named `group:artifact`
  - When the SBOM writes
  - Then its URL reads `pkg:maven/group/artifact`

## Dependencies
- REQ-086 for the records.
