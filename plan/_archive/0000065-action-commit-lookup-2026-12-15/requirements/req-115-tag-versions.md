---
title: "Requirement: REQ-115 - Tag versions"
summary: "Each commit-pinned action reads the highest version tag on its commit."
status: "active"
version: "0.38.0"
---
# Requirement: REQ-115 - Tag versions

**Feature:** 0000065-action-commit-lookup
**Source:** US-111
**Priority:** must-have

## User Story

As a workflow owner, I see each commit pin's tag version, so advisories match.

## Functional Requirements
- A ref reader parses git's ref advertisement into tags by commit.
- Pin resolution sets a commit pin's version from the highest version tag on its commit.

## Acceptance Criteria
- [ ] AC-1: Ref parse
  - Given a ref advertisement with light and annotated tags
  - When it parses
  - Then each commit maps to its tag names, with peeled commits for annotated tags
- [ ] AC-2: Highest tag
  - Given a commit with tags `v4`, `v4.1`, and `v4.1.1`
  - When a pin with no comment resolves
  - Then it reads `v4.1.1`
- [ ] AC-3: Reader
  - Given two pins of one repo
  - When the reader runs
  - Then it reads the refs once, with no token, from the checked repo URL only

## Dependencies
- None.
