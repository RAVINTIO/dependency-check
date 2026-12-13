---
title: "Requirement: REQ-073 - uv and Poetry"
summary: "uv.lock and poetry.lock parse into PyPI packages, with direct and dev flags."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-073 - uv and Poetry

**Feature:** 0000036-python
**Source:** US-069
**Priority:** must-have

## User Story

As a repo owner, I see `uv.lock` and `poetry.lock` packages scanned, with direct and dev flags.

## Functional Requirements
- A TOML subset reader reads both files. It refuses multi-line strings, bare dates, duplicate keys, and tables defined twice.
- `uv.lock`: workspace members give no record. Their dependency lists set direct and dev flags. Flags spread through `dependencies`.
- `poetry.lock`: `groups` or `category` sets dev. `pyproject.toml` names the direct packages.
- Names take the normal form. Each `sha256:` hash becomes an SRI token.

## Acceptance Criteria
- [ ] AC-1: uv flags
  - Given a `uv.lock` with one member, a runtime chain, and a dev-only package
  - When it parses
  - Then the chain reads runtime, the member's names read direct, and the dev-only package reads dev
- [ ] AC-2: Poetry flags
  - Given a `poetry.lock` with `main` and `dev` groups and a `pyproject.toml`
  - When it parses
  - Then dev and direct flags follow the groups and the manifest
- [ ] AC-3: Refusal
  - Given a TOML file with a multi-line string
  - When it parses
  - Then a lockfile error names the line

## Dependencies
- REQ-075 for the checks.
