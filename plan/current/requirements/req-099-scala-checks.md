---
title: "Requirement: REQ-099 - Scala checks"
summary: "Scala packages route through the Maven adapter for OSV and SBOM."
status: "active"
version: "0.30.0"
---
# Requirement: REQ-099 - Scala checks

**Feature:** 0000048-scala
**Source:** US-095
**Priority:** must-have

## User Story

As a repo owner, I see Maven advisories, SHA-1 hash results, and dev flags for Scala packages.

## Functional Requirements
- The Maven adapter reads `build.sbt.lock`.
- The OSV query names ecosystem `Maven` for a Scala record.
- The SBOM writes `pkg:maven` URLs.

## Acceptance Criteria
- [ ] AC-1: Routing
  - Given the name `build.sbt.lock`
  - When the adapter lookup runs
  - Then it finds the Maven adapter
- [ ] AC-2: Hash
  - Given a record with a `sha1-` integrity
  - When the hash check runs
  - Then it gives no finding
- [ ] AC-3: SBOM
  - Given a record named `org.typelevel:cats-core_2.13` at 2.10.0
  - When the SBOM writes
  - Then its URL reads `pkg:maven/org.typelevel/cats-core_2.13@2.10.0`

## Dependencies
- REQ-098 for the records.
