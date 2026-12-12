---
title: "Requirement: REQ-013 - advisory shapes"
summary: "Read odd advisory records without a crash and show exploit fields correctly."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-013 - advisory shapes

**Feature:** 0000024-bug-hunt-round-1
**Source:** US-013
**Priority:** must-have

## User Story

As a repo owner, I get correct findings from odd advisory records, so that no record crashes the scan or misstates a fix.

## Functional Requirements
- `isMalicious` counts `CWE-506` only when `database_specific.cwe_ids` is a list that holds it.
- `lowestFix` skips null or non-object entries, ranges, and events, and counts only string `fixed` values.
- The EPSS text shows the score rounded down to 2 decimals without float error.
- `advisory.kev` is false when the advisory has no CVE and KEV did not fail.
- A fix counts as breaking when the major rises, when the minor rises under major 0, or when the patch rises under `0.0`.

## Acceptance Criteria
- [ ] AC-1: Odd CWE and affected shapes
  - Given records with `cwe_ids` as a string `CWE-5060`, as an object, and with a null affected entry and a null event
  - When the check runs
  - Then no call throws, and no record counts as malware
- [ ] AC-2: EPSS text and KEV flag
  - Given EPSS scores 0.29, 0.57, and 0.58, and a repo whose only advisory has no CVE
  - When the check runs
  - Then the text shows `EPSS 0.29.`, `EPSS 0.57.`, and `EPSS 0.58.`, and `kev` is false
- [ ] AC-3: Breaking fix under 0.0
  - Given version `0.0.3` with a fix in `0.0.4`
  - When the check runs
  - Then `breakingFix` is true

## Dependencies
- None.
