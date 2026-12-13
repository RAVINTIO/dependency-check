---
title: "Requirement: REQ-063 - fail-closed gate"
summary: "The run exits 4 when a found lockfile goes unread or no lockfile scans, unless --allow-skips is passed."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-063 - fail-closed gate

**Feature:** 0000034-ecosystem-adapters
**Source:** US-058
**Priority:** must-have

## User Story

As a CI owner, I see the gate fail when a lockfile goes unread.

## Functional Requirements
- The run exits 4 when any lockfile entry reads `skipped`, or when no lockfile in the run scans.
- A repo with no lockfile never counts. A repo skipped for a fetch or tree error counts.
- Precedence: an error exits 2, and a rate limit exits 3 as today. A block exits 1. Otherwise an unread lockfile exits 4.
- `--allow-skips` takes no value. It turns exit 4 into 0 and changes nothing else.
- Stderr names the count of unread lockfiles when the run exits 4.
- The report summary gains `unreadLockfiles`.

## Acceptance Criteria
- [ ] AC-1: Broken lockfile
  - Given a folder whose lockfile fails to parse
  - When the scan runs
  - Then it exits 4, and with `--allow-skips` it exits 0
- [ ] AC-2: Nothing scanned
  - Given a folder with no lockfile
  - When the scan runs
  - Then it exits 4
- [ ] AC-3: Block wins
  - Given a block and a broken lockfile
  - When the scan runs
  - Then it exits 1

## Dependencies
- REQ-061 for the lockfile entries.
