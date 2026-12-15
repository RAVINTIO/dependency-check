---
title: "Requirement: REQ-108 - Verified snapshot"
summary: "The scan reads a snapshot only from the Stackage repo, and only when its size and hash match."
status: "active"
version: "0.34.0"
---
# Requirement: REQ-108 - Verified snapshot

**Feature:** 0000069-stackage-snapshot-read
**Source:** US-104
**Priority:** must-have

## User Story

As a repo owner, I trust that the snapshot the scan read is the one the lockfile pins.

## Functional Requirements
- The scan fetches a snapshot only under the Stackage snapshot repo prefix, with no credentials.
- The body must match the lockfile's size and SHA-256.
- A failure keeps the extra-deps, and the note names the cause.

## Acceptance Criteria
- [ ] AC-1: Fetch
  - Given a lockfile that pins a snapshot on the allowed prefix
  - When the scan reads it
  - Then the reader fetches it once with no token and passes it to the parse
- [ ] AC-2: Refusal
  - Given another host, a wrong size, or a wrong SHA-256
  - When the scan reads it
  - Then no snapshot record appears, and the note names the cause
- [ ] AC-3: Wiring
  - Given a local Stack folder
  - When the scan runs
  - Then the report holds the snapshot records

## Dependencies
- REQ-107.
