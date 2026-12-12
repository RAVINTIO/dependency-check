---
title: "Requirement: REQ-040 - source diff wiring"
summary: "Return the source commit from the verifier, keep the repository folder, and add the source-diff check to every scan."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-040 - source diff wiring

**Feature:** 0000033-source-diff
**Source:** US-035
**Priority:** must-have

## User Story

As a repo owner, I get each verified version's tarball read once per scan, so that its files can be compared.

## Functional Requirements
- `verifyBundle` also returns `commit`, the Fulcio source repository digest extension as a 40-character hex string, or null.
- The registry slim versions keep `directory`, the `repository.directory` string or null.
- `runScan` adds `createSourceDiffCheck` to the default checks:
  - the tarball client uses `osvFetch`
  - the source tree client uses the GitHub `fetch`, `apiBase`, and `token`
- The `--no-source-diff` flag maps to `sourceDiff: false`. With it, the check sends no call.
- Only a version whose bundle verifies, with a signer repo and a commit, gets a tarball or tree call.

## Acceptance Criteria
- [ ] AC-1: Token isolation
  - Given a scan with a token and a verified version
  - When the scan runs
  - Then the tarball request carries no `Authorization` header, and the tree request goes through the GitHub fetch
- [ ] AC-2: Flag
  - Given `--no-source-diff`
  - When the CLI scans a verified version
  - Then no tarball or tree request goes out
- [ ] AC-3: No provenance
  - Given a version without the provenance mark
  - When the scan runs
  - Then no tarball or tree request goes out

## Dependencies
- REQ-037, REQ-038, and REQ-039.
