---
title: "Requirement: REQ-095 - Action checks"
summary: "Actions get range-matched advisories, a pin warning, and pkg:githubactions SBOM entries."
status: "active"
version: "0.28.0"
---
# Requirement: REQ-095 - Action checks

**Feature:** 0000046-github-actions
**Source:** US-091
**Priority:** must-have

## User Story

As a repo owner, I see action advisories, a warning for each tag pin, and `pkg:githubactions` SBOM entries.

## Functional Requirements
- The OSV query names ecosystem `GitHub Actions` and sends no version.
- The check keeps each advisory whose range holds the version.
- A pin that is not a commit gets a 20-point warning. The SBOM writes `pkg:githubactions` URLs.

## Acceptance Criteria
- [ ] AC-1: Query and match
  - Given an action at `v44` and advisories fixed in `46.0.1` and `10.0.0`
  - When the check runs
  - Then the query sends no version, and only the first advisory applies
- [ ] AC-2: Pin
  - Given a tag pin and a commit pin
  - When the hash check runs
  - Then the tag pin warns that it is not a commit, and the commit pin gets an info finding
- [ ] AC-3: SBOM
  - Given a record named `actions/checkout` at `v4`
  - When the SBOM writes
  - Then its URL reads `pkg:githubactions/actions/checkout@v4`

## Dependencies
- REQ-094 for the records.
