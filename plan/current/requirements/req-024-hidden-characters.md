---
title: "Requirement: REQ-024 - hidden characters"
summary: "Show every bidi, invisible, and tag character in the Markdown report as `?`, and treat Unicode line breaks as spaces."
status: "active"
version: "0.3.5"
---
# Requirement: REQ-024 - hidden characters

**Feature:** 0000028-bug-hunt-round-5
**Source:** US-025
**Priority:** must-have

## User Story

As a repo owner, I trust that each package name and version in the report is a real npm name and version.

## Functional Requirements
- The Markdown report and lockfile reasons show each control, format, and surrogate character as `?`, and each filler and variation selector too.
- It turns U+2028 and U+2029 into a space, as it does other line breaks.

## Acceptance Criteria
- [ ] AC-1: Hidden characters
  - Given a name that holds U+061C, U+00AD, U+2060, U+E0041, and U+FEFF
  - When the Markdown report renders
  - Then each one shows as `?`
- [ ] AC-2: Line separators
  - Given a name that holds U+2028 and U+2029
  - When the Markdown report renders
  - Then each one shows as a space

## Dependencies
- None.
