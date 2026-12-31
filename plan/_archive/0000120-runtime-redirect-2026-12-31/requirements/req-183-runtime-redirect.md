---
title: "Requirement: REQ-183 - Run-time redirect"
summary: "The redirect rule folds the navigation target, so a URL built from parts or decoded at run time counts."
status: "active"
version: "0.92.0"
---
# Requirement: REQ-183 - Run-time redirect

**Feature:** 0000120-runtime-redirect
**Source:** US-179
**Priority:** must-have

## User Story

As a maintainer, I see a redirect warning when a package builds or decodes its outside URL before it navigates.

## Functional Requirements
- `redirectsPage` finds each navigation call in the tokens of a file that matches `NAVIGATION`.
- It folds the target with `foldAt` and the file's `constants`.
- A folded value that starts with an outside http(s) URL counts as a redirect.
- The corpus floor for redirect is precision 1 and recall 1.

## Acceptance Criteria
- [ ] AC-1: `redirectsPage` is true when a navigation target folds to an outside URL. A relative path, a `www.w3.org` URL, or no value gives false.
  - Given the cases in the design rules
  - When the tests run
  - Then each outcome matches the rules table
- [ ] AC-2: The benchmark redirect rule reaches recall 1 at precision 1, and the floor holds both.
  - Given the benchmark corpus or the live data
  - When the measurement runs
  - Then the scores meet the floors

## Dependencies
- None.
