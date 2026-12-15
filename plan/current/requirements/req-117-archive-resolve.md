---
title: "Requirement: REQ-117 - Archive resolve"
summary: "A GitHub-mode root pom.xml resolves from the repo archive with --maven."
status: "active"
version: "0.39.0"
---
# Requirement: REQ-117 - Archive resolve

**Feature:** 0000062-maven-github-mode
**Source:** US-113
**Priority:** must-have

## User Story

As an organisation owner, I see Maven packages in a GitHub-mode scan with `--maven`.

## Functional Requirements
- A GitHub source extracts its repo archive once, on the first root `pom.xml` read.
- The resolver runs in the pom's folder inside the scratch folder.

## Acceptance Criteria
- [ ] AC-1: Resolve
  - Given a GitHub-mode scan with a resolver and a repo with a root `pom.xml`
  - When the scan reads the pom
  - Then the resolver runs in the extracted pom folder, and its tree gives records
- [ ] AC-2: One fetch
  - Given a repo with two root `pom.xml` files
  - When the scan reads both
  - Then it fetches the archive once
- [ ] AC-3: No flag
  - Given a GitHub-mode scan with no resolver
  - When the scan reads a root `pom.xml`
  - Then it skips with the `--maven` reason

## Dependencies
- None.
