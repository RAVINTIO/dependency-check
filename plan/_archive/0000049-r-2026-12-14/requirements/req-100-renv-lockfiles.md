---
title: "Requirement: REQ-100 - renv lockfiles"
summary: "renv.lock parses into package records with licences."
status: "active"
version: "0.31.0"
---
# Requirement: REQ-100 - renv lockfiles

**Feature:** 0000049-r
**Source:** US-096
**Priority:** must-have

## User Story

As a repo owner, I see each `renv.lock` package scanned with its licence.

## Functional Requirements
- Each repository or GitHub package gives one record named by `Package`, with its licence.
- A GitHub package resolves to its commit. Bioconductor and local packages give no record.
- No record reads direct, and the lockfile entry notes why.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given repository, GitHub, Bioconductor, and local packages
  - When it parses
  - Then repository and GitHub packages give one record each with their licences, and the others give none
- [ ] AC-2: Commit and note
  - Given a GitHub package with `RemoteSha`
  - When it parses
  - Then it resolves to `git+https://github.com/{user}/{repo}#{sha}`, and a note names the missing direct flags
- [ ] AC-3: Refusal
  - Given text that is not JSON, no `Packages` map, or a package with no version
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
