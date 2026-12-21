---
title: "Requirement: REQ-172 - Clean strict check"
summary: "Every source file under src passes strict tsc with no change in behaviour."
status: "active"
version: "0.82.0"
---
# Requirement: REQ-172 - Clean strict check

**Feature:** 0000106-strict-jsdoc-types
**Source:** US-166
**Priority:** must-have

## User Story

As a maintainer, every source file passes the strict check today, so a new error stands out.

## Functional Requirements
- Fix each strict error with a type annotation, a JSDoc cast, or a guard that keeps the old result.

## Acceptance Criteria
- [ ] AC-1: Zero errors
  - Given `jsconfig.json`
  - When `tsc -p jsconfig.json` runs
  - Then it reports 0 errors, and the full suite still passes

## Dependencies
- REQ-171.
