---
title: "Requirement: REQ-142 - Maven Central checksums"
summary: "Compare the SHA-1 of each hashed Maven record with Maven Central."
status: "active"
version: "0.60.0"
---
# Requirement: REQ-142 - Maven Central checksums

**Feature:** 0000080-maven-central-checksums
**Source:** US-137
**Priority:** must-have

## User Story

As a Java or Scala project owner, I see a block when a resolved jar differs from Maven Central.

## Functional Requirements
- A Maven Central client reads the `.jar.sha1` file of a record.
- The registry-identity check covers Maven records.

## Acceptance Criteria
- [ ] AC-1: Hash differs
  - Given a Maven record whose SHA-1 differs from the Maven Central checksum file
  - When the registry-identity check runs
  - Then it blocks at 100 points
- [ ] AC-2: Hash matches or absent
  - Given a Maven record whose SHA-1 matches
  - When the registry-identity check runs
  - Then it gives no finding
  - And a record with no hash sends no request
- [ ] AC-3: Failed or missing read
  - Given a checksum read that fails or answers 404
  - When the registry-identity check runs
  - Then it gives an `info` finding

## Dependencies
- REQ-141.
