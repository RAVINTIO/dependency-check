---
title: "Requirement: REQ-127 - Gradle hashes"
summary: "gradle.lockfile records take SHA-256 hashes from gradle/verification-metadata.xml."
status: "active"
version: "0.46.0"
---
# Requirement: REQ-127 - Gradle hashes

**Feature:** 0000061-java-registry-checks
**Source:** US-123
**Priority:** must-have

## User Story

As a Gradle project owner, I see the SHA-256 hashes from `gradle/verification-metadata.xml` on my records.

## Functional Requirements
- The Maven adapter reads `gradle/verification-metadata.xml` as an optional companion of `gradle.lockfile`.
- Each record takes the `sha256` values of its `.jar` and `.aar` artifacts as integrity.
- A missing verification file gives no note, so the Gradle note stays.

## Acceptance Criteria
- [ ] AC-1: Hashes
  - Given a `gradle.lockfile` beside a `gradle/verification-metadata.xml` that lists its components
  - When the scan reads it
  - Then each listed record carries SHA-256 integrity, and `integrity-missing` gives no finding for it
- [ ] AC-2: Missing file
  - Given a `gradle.lockfile` with no verification file
  - When the scan reads it
  - Then the lockfile entry keeps the Gradle note
- [ ] AC-3: Bad file
  - Given a verification file that does not read
  - When the scan reads the lockfile
  - Then the note names the cause, and records keep no hash

## Dependencies
- None.
