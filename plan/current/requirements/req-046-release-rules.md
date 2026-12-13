---
title: "Requirement: REQ-046 - release rules"
summary: "Compare each version with its previous release for install scripts, publisher, patch dependencies, and size."
status: "active"
version: "0.9.0"
---
# Requirement: REQ-046 - release rules

**Feature:** 0000008-release-behaviour
**Source:** US-042
**Priority:** must-have

## User Story

As a repo owner, I see a warn when a release adds an install script, and small weights for weaker changes.

## Functional Requirements
- The check covers each entry that the registry identity check covers, and whose version the packument holds.
- The previous release is the highest version lower than this one under `compareVersions`. A stable version skips prereleases.
- Rules, in this order:
  - an install script where the previous release had none: `warn`, 40 points
  - install script digests that differ: `warn`, 10 points
  - a publisher on no version with an earlier publish date: `warn`, 10 points
  - a new dependency name within the same major and minor: `warn`, 10 points
  - unpacked size over 5 times the previous, and over 1,000,000 bytes larger: `warn`, 10 points
- The 10-point rules count only for a version published in the last 365 days. An added install script counts at any age.
- A publisher of `GitHub Actions` on a version with provenance gives no publisher finding.
- A missing value on either side gives no finding for that rule. A version with no previous release gives no finding.
- The dependency reason names up to 3 new names that pass the npm name pattern, and counts the rest.
- A registry failure gives no finding.

## Acceptance Criteria
- [ ] AC-1: Added script
  - Given version 1.0.1 with a `preinstall` script, and 1.0.0 with none
  - When the check runs on 1.0.1
  - Then it gives a `warn` worth 40 points
- [ ] AC-2: Weak signs
  - Given a changed script, a first-time publisher, a new patch dependency, and a size jump
  - When the check runs
  - Then each gives a `warn` worth 10 points, in rule order
- [ ] AC-3: No previous release
  - Given the first release, or a prerelease before a stable version
  - When the check runs on the stable version with no stable predecessor
  - Then it gives no finding

## Dependencies
- REQ-045.
