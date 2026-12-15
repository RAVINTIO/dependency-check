---
title: "Requirement: REQ-116 - Comment check"
summary: "A wrong tag comment gives way to the tag version, and a failed read keeps the old version."
status: "active"
version: "0.38.0"
---
# Requirement: REQ-116 - Comment check

**Feature:** 0000065-action-commit-lookup
**Source:** US-112
**Priority:** must-have

## User Story

As a workflow owner, I see when a tag comment disagrees with its commit.

## Functional Requirements
- A comment that a tag on the commit carries stays the version.
- A comment that no tag on the commit carries gives way, and the note counts it.
- A failed read keeps the version, and the note names the cause.

## Acceptance Criteria
- [ ] AC-1: Mismatch
  - Given a pin whose comment no tag on its commit carries
  - When it resolves
  - Then it reads the highest tag, and the note counts 1 mismatch
- [ ] AC-2: Failed read
  - Given a ref read that fails
  - When the pins resolve
  - Then each keeps its version, and the note names the cause
- [ ] AC-3: Scan wiring
  - Given a workflow folder and a fetch that serves refs
  - When the scan runs
  - Then the report holds the tag versions and the note

## Dependencies
- REQ-115.
