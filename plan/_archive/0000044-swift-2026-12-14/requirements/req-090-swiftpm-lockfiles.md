---
title: "Requirement: REQ-090 - SwiftPM lockfiles"
summary: "Package.resolved parses into package records named by repo URL."
status: "active"
version: "0.26.0"
---
# Requirement: REQ-090 - SwiftPM lockfiles

**Feature:** 0000044-swift
**Source:** US-086
**Priority:** must-have

## User Story

As a repo owner, I see each `Package.resolved` pin scanned, named by its repo URL.

## Functional Requirements
- Each remote pin gives one record, named by its URL in lowercase with no scheme or `.git`.
- A branch pin takes its revision as the version. Local and file system pins give no record.
- No record reads direct, and the lockfile entry notes why.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given version 1 and version 2 files with remote and local pins
  - When it parses
  - Then each remote pin gives one record named by its URL
- [ ] AC-2: Versions and note
  - Given a tagged pin and a branch pin
  - When it parses
  - Then the tagged pin takes its version, the branch pin its revision, and a note names the missing direct flags
- [ ] AC-3: Refusal
  - Given text that is not JSON, or `version` 4
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
