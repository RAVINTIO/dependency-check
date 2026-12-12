---
title: "Requirement: REQ-012 - safe lockfile reads"
summary: "Refuse oversized or odd lockfiles before reading them, and keep error reasons short and safe."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-012 - safe lockfile reads

**Feature:** 0000024-bug-hunt-round-1
**Source:** US-012
**Priority:** must-have

## User Story

As a repo owner, I see a skipped repo with a short safe reason for an odd lockfile, so that the scan goes on.

## Functional Requirements
- The local reader checks `stat` first. A path that is not a regular file gives a skipped repo with reason `package-lock.json is not a file`.
- A local file larger than `MAX_LOCKFILE_CHARS` bytes gives a skipped repo before any read.
- `fetchLockfile` refuses a body whose `content-length` exceeds the cap. It also stops reading a streamed body at the cap and skips the repo.
- Every `LockfileError` message quotes at most 80 characters of lockfile text, with control characters replaced by `?`.

## Acceptance Criteria
- [ ] AC-1: Odd local files
  - Given a directory and a FIFO named `package-lock.json`
  - When the scan runs on each folder
  - Then the report lists each repo as skipped with a reason, and the scan finishes without a hang
- [ ] AC-2: Oversized files
  - Given a local file and a GitHub body each over the cap
  - When the scan runs
  - Then the report lists each repo as skipped with a size reason, and the reader never holds the whole body
- [ ] AC-3: Safe reasons
  - Given a `lockfileVersion` string of 1,000 characters with an escape character
  - When the lockfile parses
  - Then the reason is under 200 characters and holds no control character

## Dependencies
- None.
