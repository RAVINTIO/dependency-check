---
title: "Requirement: REQ-042 - registry status"
summary: "Keep each version's deprecation mark and the maintainer count in the registry slim cache."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-042 - registry status

**Feature:** 0000007-maintenance-health
**Source:** US-039
**Priority:** must-have

## User Story

As a repo owner, I get the deprecation and maintainer count from the packument the scan already reads.

## Functional Requirements
- Each slim version keeps `deprecated: true` when its manifest holds a non-empty `deprecated` string, else `false`. The cache never keeps the text.
- The slim packument keeps `maintainers`, the length of the packument's `maintainers` array, or null when the field is not an array.
- No other field changes, and the registry client sends no new request.

## Acceptance Criteria
- [ ] AC-1: Deprecated
  - Given a version with `deprecated: "use x"` and one with `deprecated: ""`
  - When the client reads the packument
  - Then the first keeps `deprecated: true` and the second `false`
- [ ] AC-2: Maintainers
  - Given a packument with 2 maintainers, and one with no array
  - When the client reads them
  - Then `maintainers` holds 2 and null
- [ ] AC-3: No text
  - Given a deprecation string with Markdown and HTML
  - When the client reads the packument
  - Then the slim cache holds no copy of the string

## Dependencies
- None.
