---
title: "Requirement: REQ-162 - Module split"
summary: "Split scan and registry-data into single-purpose modules behind re-exports."
status: "active"
version: "0.77.0"
---
# Requirement: REQ-162 - Module split

**Feature:** 0000100-module-split
**Source:** US-157
**Priority:** must-have

## User Story

As a maintainer, I find and change one concern in one small module.

## Functional Requirements
- Move code out of `scan.mjs` and `registry-data.mjs` with no logic change.

## Acceptance Criteria
- [ ] AC-1: Scan split
  - Given `scan.mjs`
  - When the move ends
  - Then it holds only the scan loop and re-exports, and each other concern has its own module
- [ ] AC-2: Registry data split
  - Given `registry-data.mjs`
  - When the move ends
  - Then it re-exports per-ecosystem modules and keeps only the factory map
- [ ] AC-3: Same behaviour
  - Given the existing suite
  - When it runs
  - Then every test passes unchanged, no new module passes 300 lines, and no import cycle exists

## Dependencies
- None.
