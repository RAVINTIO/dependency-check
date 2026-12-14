---
title: "Requirement: REQ-094 - Workflow actions"
summary: "Workflow uses lines parse into action records named by repo."
status: "active"
version: "0.28.0"
---
# Requirement: REQ-094 - Workflow actions

**Feature:** 0000046-github-actions
**Source:** US-090
**Priority:** must-have

## User Story

As a repo owner, I see each action my workflows use, named by its repo.

## Functional Requirements
- The search finds `.yml` and `.yaml` files in the root `.github/workflows/` folder.
- Each action or reusable workflow gives one record named `owner/repo` in lowercase.
- Local and Docker lines give no record.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given a workflow with step actions, a reusable workflow, a local action, and a Docker image
  - When it parses
  - Then each action and the reusable workflow give one record, and the others give none
- [ ] AC-2: Search
  - Given a repo with workflow files and a YAML file elsewhere
  - When the search runs
  - Then it keeps the workflow files only
- [ ] AC-3: Refusal
  - Given a `uses:` line with no `@ref`
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
