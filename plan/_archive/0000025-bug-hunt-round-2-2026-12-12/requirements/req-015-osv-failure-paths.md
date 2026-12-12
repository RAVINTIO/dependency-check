---
title: "Requirement: REQ-015 - OSV failure paths"
summary: "Reject odd OSV ids and bodies, keep one withdrawn record from downgrading a repo, and guard the fetch limiter."
status: "active"
version: "0.3.2"
---
# Requirement: REQ-015 - OSV failure paths

**Feature:** 0000025-bug-hunt-round-2
**Source:** US-015
**Priority:** must-have

## User Story

As a repo owner, I get correct advisory data when OSV answers oddly, so that one bad record never downgrades a block.

## Functional Requirements
- The id filter rejects ids made only of dots.
- A record body that is not a JSON object raises `OsvError`.
- A 404 on one record leaves that record out. Other records for the repo still score. Any other failure keeps the whole-repo warning.
- If every record for the repo answers 404, the repo keeps the whole-repo warning.
- A non-string `next_page_token` raises `OsvError`.
- A body read that fails reports the read error, such as `TimeoutError`, not invalid JSON.
- A network failure names its cause code when it has one, such as `TypeError (ECONNREFUSED)`.
- `mapLimit` raises `RangeError` for a limit that is not a positive integer.
- The client cancels every failure body and reads no body over 50,000,000 bytes.

## Acceptance Criteria
- [ ] AC-1: Odd ids and bodies
  - Given an advisory id `..` and record bodies of a JSON string and an array
  - When the check runs
  - Then the check drops the id, and each odd body gives the OSV warning
- [ ] AC-2: Withdrawn record
  - Given a repo whose advisories hold one 404 record and one CRITICAL record
  - When the check runs
  - Then the CRITICAL record still blocks
- [ ] AC-3: Limiter and paging guards
  - Given a limit of 0 and a numeric `next_page_token`
  - When each call runs
  - Then `mapLimit` raises `RangeError`, and the lookup raises `OsvError`

## Dependencies
- None.
