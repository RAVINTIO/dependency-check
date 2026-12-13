---
title: "Requirement: REQ-067 - manifest note"
summary: "The scan reads the package.json beside an npm 6 lockfile or yarn.lock, and notes on the lockfile entry when flags are incomplete."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-067 - manifest note

**Feature:** 0000035-npm-lockfile-forms
**Source:** US-063
**Priority:** must-have

## User Story

As a repo owner, I see a note when the scan could not set direct or dev flags.

## Functional Requirements
- The npm adapter's `manifestFor(name, text)` returns `package.json` for a `yarn.lock` and for an npm lockfile with `lockfileVersion` 1. It returns null otherwise.
- The scan reads `package.json` from the lockfile's folder, from the local folder or the GitHub contents endpoint. A rate limit or auth error stops the run, as for a lockfile.
- A manifest over 5,000,000 characters, not JSON, or not an object reads as unreadable.
- A missing or unreadable manifest sets the note `package.json not read: {reason}`. No package reads direct or dev.
- A yarn manifest with `workspaces` sets the note `workspace manifests not read: dev flags unknown`. No package reads dev.
- The lockfile entry carries `note` only when one applies. The Markdown report shows it beside the lockfile.

## Acceptance Criteria
- [ ] AC-1: Missing manifest
  - Given a `yarn.lock` with no `package.json` beside it
  - When the scan runs
  - Then the entry notes `package.json not read`, and no package reads direct or dev
- [ ] AC-2: Workspace root
  - Given a `yarn.lock` beside a manifest with `workspaces`
  - When the scan runs
  - Then the entry notes the workspace gap, and no package reads dev
- [ ] AC-3: Calls
  - Given a GitHub repo with a v3 `package-lock.json` and a `yarn.lock`
  - When the scan runs
  - Then it sends 1 tree call and 3 contents calls

## Dependencies
- None.
