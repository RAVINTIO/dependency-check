---
title: "Requirement: REQ-072 - pnpm 11"
summary: "A pnpm 11 lockfile, lockfileVersion 13.x, parses into npm packages, with direct and dev flags from its projects."
status: "active"
version: "0.17.0"
---
# Requirement: REQ-072 - pnpm 11

**Feature:** 0000054-pnpm-11-lockfile
**Source:** US-068
**Priority:** must-have

## User Story

As a repo owner, I see a pnpm 11 `pnpm-lock.yaml` scanned, with direct and dev flags from its projects.

## Functional Requirements
- `lockfileVersion` 13.x parses. `projects` count as importers, and `packages` hold both metadata and edges.
- A project value turns into a version:
  - `catalog:` or `catalog:{name}` reads `settings.catalogs`, as a string or a `{version}` map
  - a plain version stays as it is
  - `npm:real@version` leads to `real@version`
  - a `{specifier, version}` map gives its `version`
- A `workspace:`, `link:`, or `runtime:` value, or a catalog miss, adds no root.
- A package key whose version starts with `runtime:` gives no record.
- A top-level `integrity` counts when `resolution` holds none.

## Acceptance Criteria
- [ ] AC-1: Packages
  - Given a 13.0 document with three packages, each with a top-level `integrity`
  - When it parses
  - Then it yields three records with those hashes
- [ ] AC-2: Flags
  - Given two projects using a default catalog, a named catalog, an alias, and a dev dependency
  - When it parses
  - Then direct and dev flags match the 9.0 rules
- [ ] AC-3: No record
  - Given a `runtime:` package, a `workspace:` value, and a catalog miss
  - When it parses
  - Then none gives a record or a root

## Dependencies
- REQ-069 for the 9.x rules.
