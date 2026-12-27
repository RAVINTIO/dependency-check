---
title: "Requirement: REQ-180 - Literal redirect URL"
summary: "The redirect signal needs a hard-coded outside URL at the navigation call, and the check reads the exports entry."
status: "active"
version: "0.89.0"
---
# Requirement: REQ-180 - Literal redirect URL

**Feature:** 0000117-redirect-literal-url
**Source:** US-176
**Priority:** must-have

## User Story

As a developer, I get a redirect block only when the entry file sends the page to a hard-coded outside URL.

## Functional Requirements
- `redirectsPage` matches a navigation call whose argument, or assigned value, starts with a quoted http(s) URL with a host.
- A plain name target counts when the file declares it with `const`, `let`, or `var` and such a URL. The check looks up at most 50 names per file.
- A `www.w3.org` URL does not count.
- The slim registry version keeps `exportsMain`, the string target of the `.` export, at 256 characters or fewer.
- `entryCandidates` returns the `main` paths and the `exportsMain` paths.

## Acceptance Criteria
- [ ] AC-1: Rule
  - Given navigation to a quoted URL, to a variable, or to a namespace URL
  - When `redirectsPage` runs
  - Then only the quoted outside URL matches, and the check reads the `exports` entry
- [ ] AC-2: Live
  - Given the live sample and the 44 siblings
  - When the study runs
  - Then 0 benign packages block, and all 44 siblings match

## Dependencies
- None.
