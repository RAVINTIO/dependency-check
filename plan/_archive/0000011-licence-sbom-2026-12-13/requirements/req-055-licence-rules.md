---
title: "Requirement: REQ-055 - licence rules"
summary: "Weigh each package licence against the approved list and against the previous release."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-055 - licence rules

**Feature:** 0000011-licence-sbom
**Source:** US-050
**Priority:** must-have

## User Story

As a repo owner, I see points when a licence falls outside my approved list or leaves it in a release.

## Functional Requirements
- The licence comes from the lockfile entry, else from the registry for a covered entry.
- Rules:
  - no licence: `warn`, 10 points
  - `SEE LICENSE IN ...`: `warn`, 10 points
  - `UNLICENSED`: `warn`, 20 points
  - an expression that does not parse: `warn`, 10 points
  - tier `other`: `warn`, 20 points
  - tier `review`: `warn`, 10 points
  - the previous release's registry licence had tier `approved`, and this one does not: `warn`, 10 points
- Ids passed with `--allow-licence` join the approved list for the run.
- Reasons carry constants only.

## Acceptance Criteria
- [ ] AC-1: Other licence
  - Given a package licensed `GPL-3.0-only`
  - When the check runs
  - Then it gives a `warn` worth 20 points
- [ ] AC-2: Release change
  - Given a previous release under MIT and a release under `BUSL-1.1`
  - When the check runs
  - Then it gives 20 and 10 points
- [ ] AC-3: Allow flag
  - Given `GPL-3.0-only` in the extra approved ids
  - When the check runs
  - Then it gives no finding

## Dependencies
- REQ-054.
