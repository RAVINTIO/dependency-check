---
title: "Requirement: REQ-175 - Young redirect block"
summary: "Block a young single-maintainer npm package whose entry file redirects the browser to an outside URL."
status: "active"
version: "0.84.0"
---
# Requirement: REQ-175 - Young redirect block

**Feature:** 0000109-young-npm-no-install-script
**Source:** US-170
**Priority:** must-have

## User Story

As a maintainer, a young single-maintainer npm package whose entry file redirects to an outside URL blocks my scan.

## Functional Requirements
- `redirectsPage(text)` is true when the text calls `location.assign(` or `location.replace(`, or assigns to `location`, `window.location`, or `location.href`, and holds an `http://` or `https://` URL.
- The tarball summary lists the code files that redirect.
- The registry identity check reads the tarball only when the ADR-0088 gate holds and the version has no install script.

## Acceptance Criteria
- [ ] AC-1: Block
  - Given an npm package under 30 days old, a version under 7 days old, 1 maintainer, and no install script
  - When its entry file redirects to an outside URL
  - Then the check blocks at 80 points with the young redirect reason
- [ ] AC-2: No block
  - Given a failed tarball read, or a package outside the gate
  - When the check runs
  - Then it gives an info finding for the failure, and outside the gate it reads no tarball

## Dependencies
- None.
