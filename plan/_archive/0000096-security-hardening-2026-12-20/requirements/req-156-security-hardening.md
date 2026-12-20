---
title: "Requirement: REQ-156 - Input path fixes"
summary: "Fix the ReDoS, symlink, and prototype findings."
status: "active"
version: "0.73.0"
---
# Requirement: REQ-156 - Input path fixes

**Feature:** 0000096-security-hardening
**Source:** US-152
**Priority:** must-have

## User Story

As a scanner user, I scan a hostile repo without a stall, a read outside the root, or a token leak.

## Functional Requirements
- The scanner parses and reads hostile local input safely.

## Acceptance Criteria
- [ ] AC-1: Linear sbt parse
  - Given sbt output with 400k characters of repeated fake `/maven2/` paths
  - When the classpath parser reads it
  - Then it finishes in under 200 ms and keeps every valid jar entry
- [ ] AC-2: No symlink reads
  - Given a `--path` root whose `package-lock.json` is a link to a file outside the root
  - When the scanner reads local lockfiles
  - Then it skips the link with "is a symbolic link" and never reads the target
  - And the report lists the link as skipped, so the exit code stays 4
- [ ] AC-3: Null-prototype yarn fields
  - Given a yarn lock entry with no `constructor` field
  - When the parser reads it
  - Then the field map has no prototype, so `constructor` reads as absent

## Dependencies
- None.
