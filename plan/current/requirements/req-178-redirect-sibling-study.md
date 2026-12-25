---
title: "Requirement: REQ-178 - Redirect sibling study"
summary: "A rerunnable study of one npm account against the young redirect rule."
status: "active"
version: "0.87.0"
---
# Requirement: REQ-178 - Redirect sibling study

**Feature:** 0000113-redirect-sibling-check
**Source:** US-174
**Priority:** must-have

## User Story

As a maintainer, I can rerun a study of every package from one npm account against the young redirect rule.

## Functional Requirements
- `redirect-sibling-study.mjs {account}` lists the account's packages through npm search.
- For each latest version it reads the tarball in memory and prints one JSON record.
- An exported `classify` function sets the verdict from the record fields.

## Acceptance Criteria
- [ ] AC-1: Classify
  - Given records for each rule in the design
  - When `classify` runs
  - Then it returns `match`, `blocks-now`, `miss`, or `error`
- [ ] AC-2: Live result
  - Given the account behind `stonebrook-amber`
  - When the study runs
  - Then the docs record the count per verdict

## Dependencies
- None.
