---
title: "Requirement: REQ-069 - pnpm lock"
summary: "A pnpm-lock.yaml in versions 5.x, 6.x, and 9.x parses into npm packages, with direct and dev flags from its importers."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-069 - pnpm lock

**Feature:** 0000052-pnpm-yarn-berry
**Source:** US-065
**Priority:** must-have

## User Story

As a repo owner, I see a `pnpm-lock.yaml` scanned, with direct and dev flags from its importers.

## Functional Requirements
- The npm adapter lists `pnpm-lock.yaml`, and the search finds it in any folder.
- `lockfileVersion` 5.x, 6.x, and 9.x parse. Any other version fails with `pnpm lockfile version {v} is not supported`.
- Every document parses. A pnpm 9 env document marks its packages dev.
- Keys parse as `/name/version` (5.x), `/name@version` (6.x), or `name@version` (9.x). The peer suffix drops. A `name` or `version` field wins.
- A `directory` resolution or a `link:` version gives no record. A `link:` edge leads to the importer it names.
- `resolved` takes `tarball`, or `git+{repo}#{commit}` for a git resolution, or null. `integrity` takes the resolution's integrity.
- Direct: a name in any importer's `dependencies`, `devDependencies`, or `optionalDependencies`. Depth reads 1 for direct, 2 otherwise.
- Dev: importer `devDependencies` reach the package, and importer `dependencies` and `optionalDependencies` do not.
- A file with no `importers` reads its top-level dependency maps as importer `.`.

## Acceptance Criteria
- [ ] AC-1: Versions
  - Given one lockfile each in versions 5.4, 6.0, and 9.0 with the same graph
  - When each parses
  - Then each yields the same names, versions, integrity, direct flags, and dev flags
- [ ] AC-2: Workspaces
  - Given two importers, where one links the other and the other has a dev dependency
  - When it parses
  - Then that dev dependency reads direct and dev, and the link gives no record
- [ ] AC-3: Search
  - Given a repo tree with `pnpm-lock.yaml` in a subfolder
  - When the scan runs
  - Then the lockfile list shows it scanned, and it read no `package.json`

## Dependencies
- REQ-068 for the YAML read.
