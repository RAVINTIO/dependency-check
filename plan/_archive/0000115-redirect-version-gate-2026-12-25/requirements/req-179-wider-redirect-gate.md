---
title: "Requirement: REQ-179 - Wider redirect gate"
summary: "Block the young redirect signal at any version age for packages under 30 days with 1 maintainer."
status: "active"
version: "0.88.0"
---
# Requirement: REQ-179 - Wider redirect gate

**Feature:** 0000115-redirect-version-gate
**Source:** US-175
**Priority:** must-have

## User Story

As a developer, I get a block for a redirecting package under 30 days old with 1 maintainer, whatever the version age.

## Functional Requirements
- The redirect block reads the tarball when the package is under 30 days old with 1 maintainer and no install script.
- The version age plays no part in the redirect block.
- `redirectsPage` ignores a variable named `location`. A plain assignment counts only with a receiver such as `window`.
- `young-tarball-study.mjs --package-gate` samples by package age and reports the production redirect rule.

## Acceptance Criteria
- [ ] AC-1: Gate
  - Given a redirecting entry file, 1 maintainer, and a package 29 days old with a version 20 days old
  - When the check runs
  - Then it blocks at 80, and at 30 days it gives no redirect block
- [ ] AC-2: Live
  - Given the live sample under the package gate
  - When the study runs
  - Then 0 benign packages match, and all 44 siblings block

## Dependencies
- None.
