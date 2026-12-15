---
title: "Requirement: REQ-118 - Safe extract"
summary: "Archive writes stay in a scratch folder that the scan removes."
status: "active"
version: "0.39.0"
---
# Requirement: REQ-118 - Safe extract

**Feature:** 0000062-maven-github-mode
**Source:** US-114
**Priority:** must-have

## User Story

As an organisation owner, I trust that the archive writes stay in a scratch folder that the scan removes.

## Functional Requirements
- `extract` writes regular files only, each inside the target folder.
- A path that leaves the folder fails the extract.

## Acceptance Criteria
- [ ] AC-1: Extract
  - Given a tarball with files in folders
  - When `extract` runs
  - Then each file lands under the target folder with its bytes
- [ ] AC-2: Escape
  - Given a tarball entry with a `..` segment
  - When `extract` runs
  - Then it writes nothing outside the folder and gives a reason
- [ ] AC-3: Cleanup
  - Given a GitHub-mode scan that extracted an archive
  - When the repo scan ends, or the fetch fails
  - Then the scratch folder is gone, and a failed fetch skips the pom with its cause

## Dependencies
- None.
