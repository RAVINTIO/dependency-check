---
title: "Requirement: REQ-018 - advisory rules"
summary: "Read padded labels, drop withdrawn records, pick the fix from the matching range, compare versions exactly, and cap finding points."
status: "active"
version: "0.3.3"
---
# Requirement: REQ-018 - advisory rules

**Feature:** 0000026-bug-hunt-round-3
**Source:** US-019
**Priority:** must-have

## User Story

As a repo owner, I get the right severity and fix from each OSV record, so that no block falls to a warn.

## Functional Requirements
- The check trims the severity label before it maps it.
- A record with a `withdrawn` field drops out, as a 404 record does. It never counts toward the all-404 warning.
- `lowestFix` reads only the ranges whose `introduced` event is at or below the installed version. It returns the highest fix among them, or null if one of them has no fix.
- If no range holds the installed version, `lowestFix` keeps its current rule: the lowest fix above the installed version.
- `compare` reads every core part, compares long numbers as digit strings, and strips a leading `=`.
- A finding is worth at most 100 points.
- The EPSS text cuts the shortest decimal form of the score, so it never shows a step the score misses.

## Acceptance Criteria
- [ ] AC-1: Labels and withdrawn records
  - Given labels `" CRITICAL"` and `"HIGH "`, and a CRITICAL record with `withdrawn` set
  - When the check runs
  - Then the labels give block 60 and warn 40, and the withdrawn record gives no finding
- [ ] AC-2: Fix range
  - Given installed 1.0.0 with ranges introduced 0 fixed 2.0.0, and introduced 1.5.0 fixed 1.6.0
  - When the check runs
  - Then the fix is 2.0.0, and `breakingFix` is true
- [ ] AC-3: Versions, points, and text
  - Given versions `1.2.3.4` and `1.2.3.5`, `9007199254740993.0.0` and `9007199254740992.0.0`, a KEV HIGH advisory with EPSS 0.9, and EPSS 0.09999999999999999
  - When each one runs
  - Then each pair compares as unequal, the finding is worth 100 points, and the text shows `EPSS 0.09.`

## Dependencies
- None.
