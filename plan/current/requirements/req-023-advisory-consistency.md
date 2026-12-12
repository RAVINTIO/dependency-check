---
title: "Requirement: REQ-023 - advisory consistency"
summary: "Give one package version one decision in every repo of a run, whatever its advisory records or feed faults."
status: "active"
version: "0.3.5"
---
# Requirement: REQ-023 - advisory consistency

**Feature:** 0000028-bug-hunt-round-5
**Source:** US-024
**Priority:** must-have

## User Story

As a repo owner, I see one decision for one package version in every repo of a run.

## Functional Requirements
- If every advisory record of a package version answers 404, that package version gets the `warn`. Other packages in the repo keep their findings.
- The OSV client keeps a 404 answer for the rest of the run, so it fetches each record once.
- If an EPSS lookup fails, the check still uses the scores that the client fetched earlier in the run.
- The `exploit data unavailable` info finding still names the failure.

## Acceptance Criteria
- [ ] AC-1: Per-package 404 rule
  - Given repo `o/b` with `foo` whose only advisory answers 404, and a clean package
  - When the scan runs
  - Then only `foo` gets the `warn`, and the clean package gets `allow`
- [ ] AC-2: One fetch per 404
  - Given 3 repos that list the same 404 advisory
  - When the scan runs
  - Then OSV gets one record request for that id
- [ ] AC-3: Cached EPSS
  - Given `foo` with EPSS 0.6 in `o/a`, then a failed EPSS lookup for a new CVE in `o/b`
  - When the scan runs with threshold 50
  - Then `foo` scores 70 and gets `warn` in both repos

## Dependencies
- None.
