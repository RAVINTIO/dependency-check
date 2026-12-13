---
title: "Requirement: REQ-050 - capability wiring"
summary: "Run the capability-diff check in every scan with a shared tarball client, add the flag, and document it."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-050 - capability wiring

**Feature:** 0000009-capability-diff
**Source:** US-045
**Priority:** must-have

## User Story

As a repo owner, I can turn the downloads off with `--no-capability-diff`.

## Functional Requirements
- `runScan` adds the `capability-diff` check to the default checks. Source diff and capability diff share one tarball client.
- `runScan` takes `capabilityDiff`, true by default. The CLI maps `--no-capability-diff` to false.
- The docs gain a capability diff section with each rule and its points, and the flag.

## Acceptance Criteria
- [ ] AC-1: No token
  - Given a GitHub scan with a token
  - When the check downloads tarballs
  - Then no tarball request carries an `Authorization` header
- [ ] AC-2: Flag
  - Given `--no-capability-diff`
  - When the scan runs
  - Then it sends no tarball request for the check
- [ ] AC-3: Warn in the report
  - Given a recent release that adds `child_process` use
  - When the scan runs
  - Then the report gives it a `capability-diff` warn worth 20 points

## Dependencies
- REQ-048 and REQ-049.
