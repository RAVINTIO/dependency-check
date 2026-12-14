---
title: "Requirement: REQ-089 - Resolver skips"
summary: "A pom.xml the scan does not resolve gets a skip with a reason."
status: "active"
version: "0.25.0"
---
# Requirement: REQ-089 - Resolver skips

**Feature:** 0000043-java-maven
**Source:** US-085
**Priority:** must-have

## User Story

As a repo owner, I see a skip with a reason when the scan cannot run the resolver.

## Functional Requirements
- A local scan without `--maven` skips each root `pom.xml`, and names the flag.
- A GitHub-mode scan skips each root `pom.xml` with no fetch.
- A resolver failure gives a skip with its cause. Each skip makes the scan exit 4.

## Acceptance Criteria
- [ ] AC-1: No flag
  - Given a local folder with a `pom.xml`
  - When the scan runs without `--maven`
  - Then the entry reads skipped, and its reason names `--maven`
- [ ] AC-2: GitHub mode
  - Given a repo tree with a `pom.xml`
  - When a GitHub-mode scan runs
  - Then the entry reads skipped, and no contents call fetches it
- [ ] AC-3: Failure
  - Given a resolver that exits non-zero
  - When the scan runs with `--maven`
  - Then the entry reads skipped with the exit code

## Dependencies
- REQ-088 for the resolver.
