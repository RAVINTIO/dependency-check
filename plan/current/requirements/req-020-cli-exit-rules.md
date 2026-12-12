---
title: "Requirement: REQ-020 - CLI exit rules"
summary: "Keep the exit code true when the output pipe closes, and check every path and folder option before the scan."
status: "active"
version: "0.3.4"
---
# Requirement: REQ-020 - CLI exit rules

**Feature:** 0000027-bug-hunt-round-4
**Source:** US-022
**Priority:** must-have

## User Story

As a CI owner, I get an exit code that matches the scan, whatever the pipe or path.

## Functional Requirements
- The CLI ignores an EPIPE error on stdout and stderr. The exit code still follows the scan.
- `runScan` raises an error that names the folder when `--path` is missing or is not a folder. The CLI exits 2.
- The CLI refuses an empty `--path` or `--out` value with exit 2.
- The CLI refuses a repeated `--path` or `--out` with exit 2, as it does for `--warn-threshold`.
- The CLI checks `--path`, then creates the output folder, before the scan. If either step fails, the CLI exits 2 before any network call, and a bad `--path` leaves no new folder.

## Acceptance Criteria
- [ ] AC-1: Closed pipe
  - Given a clean local scan whose stdout pipe closes at once
  - When the CLI runs
  - Then it exits 0 and prints no stack trace
- [ ] AC-2: Bad paths
  - Given `--path` to a missing folder, `--path ''`, and `--out ''`
  - When the CLI runs
  - Then each one exits 2 with a message that names the option
- [ ] AC-3: Early checks
  - Given `--out` that names a file, and a repeated `--out`
  - When the CLI runs with a fetch that counts calls
  - Then each one exits 2, and the fetch gets no call

## Dependencies
- None.
