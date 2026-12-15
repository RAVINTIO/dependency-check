---
title: "Requirement: REQ-134 - Actions registry checks"
summary: "GitHub Actions take licence and maintenance data from the deps.dev record of each action repo."
status: "active"
version: "0.53.0"
---
# Requirement: REQ-134 - Actions registry checks

**Feature:** 0000073-actions-registry-checks
**Source:** US-130
**Priority:** must-have

## User Story

As a workflow owner, I see licence and maintenance findings for each action I use.

## Functional Requirements
- A release-data client reads the deps.dev project record of each action repo.
- The licence and maintenance checks serve the `actions` ecosystem.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given an action whose repo licence sits outside the lists
  - When the licence check runs
  - Then it warns
- [ ] AC-2: Maintenance
  - Given an action whose repo GitHub marks archived
  - When the maintenance check runs
  - Then it warns
  - And the scan reads the project record once
- [ ] AC-3: Failed read
  - Given a deps.dev read that fails
  - When both checks run
  - Then the maintenance check gives an `info` finding
  - And the licence check gives none

## Dependencies
- None.
