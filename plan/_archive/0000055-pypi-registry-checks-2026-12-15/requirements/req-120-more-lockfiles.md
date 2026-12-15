---
title: "Requirement: REQ-120 - More lockfiles"
summary: "The scanner reads pdm.lock and pylock.toml into PyPI records."
status: "active"
version: "0.40.0"
---
# Requirement: REQ-120 - More lockfiles

**Feature:** 0000055-pypi-registry-checks
**Source:** US-116
**Priority:** must-have

## User Story

As a Python project owner, I see records from `pdm.lock` and `pylock.toml`.

## Functional Requirements
- `pdm.lock` gives one record per `[[package]]` table, with hashes, edges, and dev flags.
- `pylock.toml` gives one record per `[[packages]]` table, with wheel and sdist hashes.
- Both read direct names from `pyproject.toml`.

## Acceptance Criteria
- [ ] AC-1: PDM
  - Given a `pdm.lock` with a default package and a dev package
  - When the scan reads it
  - Then each gives a record with its integrity, and the dev package reads dev
- [ ] AC-2: pylock
  - Given a `pylock.toml` with wheel and sdist hashes
  - When the scan reads it
  - Then each package gives a record with its integrity
- [ ] AC-3: Direct
  - Given either lockfile beside a `pyproject.toml`
  - When the scan reads it
  - Then the manifest names read direct

## Dependencies
- None.
