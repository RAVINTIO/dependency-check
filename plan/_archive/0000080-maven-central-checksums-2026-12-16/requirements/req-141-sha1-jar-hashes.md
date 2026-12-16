---
title: "Requirement: REQ-141 - SHA-1 jar hashes"
summary: "Hash each cached Maven and sbt jar with SHA-1 beside SHA-256."
status: "active"
version: "0.60.0"
---
# Requirement: REQ-141 - SHA-1 jar hashes

**Feature:** 0000080-maven-central-checksums
**Source:** US-138
**Priority:** must-have

## User Story

As a Java or Scala project owner, I see each resolved jar carry a SHA-1 hash that Maven Central can confirm.

## Functional Requirements
- The jar hasher writes a SHA-1 field on each hash line.
- The hash-line reader accepts lines with and without the SHA-1 field.

## Acceptance Criteria
- [ ] AC-1: Both hashes
  - Given a cached jar on the Maven or sbt path
  - When the resolver hashes it
  - Then the record integrity holds a `sha256-` and a `sha1-` token
- [ ] AC-2: Older hash line
  - Given a hash line with no SHA-1 field
  - When the reader parses it
  - Then the record integrity holds the `sha256-` token only

## Dependencies
- None.
