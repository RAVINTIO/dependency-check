---
title: "Requirement: REQ-049 - capability rules"
summary: "Compare the capabilities and code size of each recent release with its previous release."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-049 - capability rules

**Feature:** 0000009-capability-diff
**Source:** US-044
**Priority:** must-have

## User Story

As a repo owner, I see a warn when a recent release adds obfuscation, child process use, or dynamic code.

## Functional Requirements
- The check covers each entry that the registry identity check covers, published in the last 365 days, with a previous release.
- The current hash comes from the lockfile sha512, else the registry. The previous hash comes from the registry. Both must be sha512.
- Rules, in this order:
  - added obfuscation: `warn`, 40 points
  - added child process use: `warn`, 20 points
  - added dynamic code: `warn`, 20 points
  - added network use: `warn`, 10 points
  - added filesystem use: `warn`, 5 points
  - a patch release whose code bytes grow by over half and by over 100,000 bytes: `warn`, 10 points
- A tarball error gives 1 info finding, `capability diff skipped: a tarball could not be read`.
- `prepare` downloads at most 4 tarballs at once and never throws.
- The check does nothing when the scan turns it off.

## Acceptance Criteria
- [ ] AC-1: Added obfuscation
  - Given a previous release with plain code, and a release with `_0x` names
  - When the check runs
  - Then it gives a `warn` worth 40 points
- [ ] AC-2: Weights
  - Given a release that adds each capability and grows a patch by 200,000 bytes
  - When the check runs
  - Then it gives 40, 20, 20, 10, 5, and 10 points, in rule order
- [ ] AC-3: No download
  - Given a release over 365 days old, a first release, and a version with only a sha1 hash
  - When the check runs
  - Then it sends no tarball request and gives no finding

## Dependencies
- REQ-048.
