---
title: "Requirement: REQ-017 - score rules"
summary: "Keep points and scores in 0 to 100, check the warn threshold, isolate failed checks, and fix the integrity rule."
status: "active"
version: "0.3.3"
---
# Requirement: REQ-017 - score rules

**Feature:** 0000026-bug-hunt-round-3
**Source:** US-017, US-018
**Priority:** must-have

## User Story

As a repo owner, I get a valid score and decision for every package, so that no odd value skews it.

## Functional Requirements
- `decide` counts a finding's points only when they are a finite number. It clamps them to 0 to 100. A string, NaN, or missing value counts as 0.
- The package score is an integer from 0 to 100. `decide` floors each finding's points before the sum.
- `runScan` raises `RangeError` for a warn threshold that is not an integer from 1 to 100. `decide` uses the default threshold when none arrives.
- A check whose `run` throws or returns a non-array gives the package one `warn` finding worth 20 points. The reason names the check and the error type.
- A check whose `prepare` throws gives every package in the repo that finding. The scan goes on.
- The integrity rule gives an `info` finding worth 0 points to git, `file:`, `link:`, and bundled entries.
- The integrity rule counts a hash only when it is a string in SRI form, such as `sha512-...`.
- The CLI refuses a repeated `--warn-threshold` with exit 2. It names a negative value as out of range.

## Acceptance Criteria
- [ ] AC-1: Points and score
  - Given findings worth -50, NaN, "15", 110, and 30 points
  - When `decide` runs
  - Then each value counts in 0 to 100, and the score is an integer from 0 to 100
- [ ] AC-2: Failed checks
  - Given a check that throws on one package, and a check whose `prepare` throws
  - When the scan runs
  - Then each affected package gets a `warn` finding that names the check, and the scan finishes
- [ ] AC-3: Integrity and threshold
  - Given a git entry, a `file:` entry, a bundled entry, and an entry with integrity `garbage`
  - When the scan runs with threshold `null` through `runScan`
  - Then `runScan` raises `RangeError`. With the default threshold, the first three get `info` and the last gets `warn`.

## Dependencies
- None.
