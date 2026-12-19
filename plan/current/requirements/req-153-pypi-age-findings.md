---
title: "Requirement: REQ-153 - PyPI age findings"
summary: "Warn on a PyPI version or project that is young."
status: "active"
version: "0.70.0"
---
# Requirement: REQ-153 - PyPI age findings

**Feature:** 0000092-pypi-registry-identity
**Source:** US-149
**Priority:** must-have

## User Story

As a Python project owner, I see a warn on a young PyPI release, so that I review it first.

## Functional Requirements
- The age of a version is the age of its earliest file upload.
- The age of a project is the age of its earliest file upload across all releases.

## Acceptance Criteria
- [ ] AC-1: Young version
  - Given a PyPI version whose earliest file is under 7 days old
  - When the registry-identity check runs
  - Then it warns at 20 points
- [ ] AC-2: Young project
  - Given a PyPI project whose earliest file is under 30 days old
  - When the registry-identity check runs
  - Then it warns at 20 points
- [ ] AC-3: Old release
  - Given a version and project older than both limits
  - When the registry-identity check runs
  - Then it gives no finding

## Dependencies
- REQ-152.
