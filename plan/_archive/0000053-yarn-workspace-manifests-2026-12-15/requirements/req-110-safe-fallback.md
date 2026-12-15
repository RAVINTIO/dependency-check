---
title: "Requirement: REQ-110 - Safe fallback"
summary: "The scan keeps the old note when it cannot read every member."
status: "active"
version: "0.35.0"
---
# Requirement: REQ-110 - Safe fallback

**Feature:** 0000053-yarn-workspace-manifests
**Source:** US-106
**Priority:** must-have

## User Story

As a repo owner, I see the old note when the scan can't read every member.

## Functional Requirements
- A failed member read keeps the workspace flag on.
- A glob that matches nothing, or more than 500 members, reads no member.
- Both local and GitHub scans list member paths.

## Acceptance Criteria
- [ ] AC-1: Failed read
  - Given a member manifest that is not valid JSON
  - When the scan runs
  - Then dev flags stay unknown and the old note stays
- [ ] AC-2: Cap
  - Given 501 matching members
  - When the scan runs
  - Then it reads none and keeps the old note
- [ ] AC-3: Wiring
  - Given a local Yarn workspace folder
  - When the scan runs
  - Then the report shows member dependencies as direct, and the note counts the members

## Dependencies
- REQ-109.
