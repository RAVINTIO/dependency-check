---
title: "Requirement: REQ-074 - Pipenv and pip"
summary: "Pipfile.lock and pinned requirements.txt lines parse into PyPI packages."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-074 - Pipenv and pip

**Feature:** 0000036-python
**Source:** US-070
**Priority:** must-have

## User Story

As a repo owner, I see `Pipfile.lock` and pinned `requirements.txt` packages scanned.

## Functional Requirements
- `Pipfile.lock`: `default` is runtime. An entry only in `develop` is dev. `Pipfile` names the direct packages.
- `requirements.txt`: each `name==version` line gives one direct runtime record with its `--hash` values.
- Option lines, unpinned lines, and URL lines give no record. The entry notes the unpinned count.

## Acceptance Criteria
- [ ] AC-1: Pipfile flags
  - Given a `Pipfile.lock` with `default` and `develop` entries and a `Pipfile`
  - When it parses
  - Then dev and direct flags follow the sections and the manifest
- [ ] AC-2: Pinned lines
  - Given a requirements file with pinned, unpinned, option, and continued hash lines
  - When it parses
  - Then only the pinned lines give records, with their hashes
- [ ] AC-3: Note
  - Given two unpinned lines
  - When it parses
  - Then the entry note names the count

## Dependencies
- REQ-073 for the shared Python helpers.
