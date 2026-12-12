---
title: "Requirement: REQ-022 - package identity"
summary: "Check each lockfile name and version, so that no crafted entry escapes the advisory lookup."
status: "active"
version: "0.3.5"
---
# Requirement: REQ-022 - package identity

**Feature:** 0000028-bug-hunt-round-5
**Source:** US-025
**Priority:** must-have

## User Story

As a repo owner, I trust that each package name and version in the report is a real npm name and version.

## Functional Requirements
- The parser checks each package name, from `name` or the path, against the npm name rule that path names already use.
- The parser checks each version: 1 to 256 characters from letters, digits, `.`, `+`, `-`, and `_`.
- An entry with no `version`, other than a link, skips the repo. The reason quotes the entry path.
- An entry with a bad name or version skips the repo. The reason quotes the entry path and names the field.

## Acceptance Criteria
- [ ] AC-1: No version
  - Given an entry `node_modules/e` with `resolved` and `integrity` but no `version`
  - When the lockfile parses
  - Then the repo skips with a reason that names `node_modules/e`
- [ ] AC-2: Bad name
  - Given entries with `name` set to an empty string and to `../../etc`
  - When the lockfile parses
  - Then each repo skips with a reason that names the `name` field
- [ ] AC-3: Key clash
  - Given entries `a` at version `1@2` and `a@1` at version `2`
  - When the lockfile parses
  - Then the repo skips, so no package escapes the OSV lookup

## Dependencies
- None.
