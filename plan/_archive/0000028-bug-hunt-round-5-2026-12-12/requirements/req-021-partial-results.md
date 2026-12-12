---
title: "Requirement: REQ-021 - partial results"
summary: "Keep the repos scanned before a late rate limit, and skip a local lockfile that fails to open."
status: "active"
version: "0.3.5"
---
# Requirement: REQ-021 - partial results

**Feature:** 0000028-bug-hunt-round-5
**Source:** US-023
**Priority:** must-have

## User Story

As a CI owner, I get the blocks found before a rate limit, so that a late limit never hides a block.

## Functional Requirements
- If a rate limit stops the scan after at least one repo, `runScan` raises `RateLimitError` with the partial report on `partialReport`.
- The CLI writes the partial report and prints its paths. It names the rate limit in stderr.
- With a partial report, the CLI exits 1 if the report holds a block, else 3.
- A rate limit on the repo list gives no partial report and exit 3, as before.
- A local lockfile that fails to open with `ELOOP`, `EACCES`, `EPERM`, `ENAMETOOLONG`, or `ENOTDIR` skips the repo. The reason names the error code. Any other open error stops the scan with exit 2.

## Acceptance Criteria
- [ ] AC-1: Late rate limit
  - Given repo `o/a` with a malware advisory, then a 429 on the lockfile of `o/b`
  - When the CLI runs
  - Then it writes a report with `o/a` and exits 1. Stderr names the rate limit.
- [ ] AC-2: Late rate limit with no block
  - Given 2 clean repos, then a 429 on a third lockfile
  - When the CLI runs
  - Then it writes a report with 2 repos and exits 3.
- [ ] AC-3: Local open error
  - Given a `package-lock.json` that is a link to itself
  - When the CLI runs with `--path`
  - Then the repo shows as skipped with reason `package-lock.json could not be opened (ELOOP)`, and the CLI exits 0.

## Dependencies
- None.
