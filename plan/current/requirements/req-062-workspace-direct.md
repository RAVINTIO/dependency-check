---
title: "Requirement: REQ-062 - workspace direct"
summary: "Dependencies that a workspace folder declares read as direct."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-062 - workspace direct

**Feature:** 0000034-ecosystem-adapters
**Source:** US-057
**Priority:** must-have

## User Story

As a repo owner, I see workspace dependencies marked as direct.

## Functional Requirements
- A workspace folder entry is a `packages` key with no `node_modules` segment, other than the root key `""`.
- The direct set holds the names in `dependencies`, `devDependencies`, `optionalDependencies`, and `peerDependencies` of the root entry and of each workspace folder entry.
- A package whose installed name sits in the direct set reads `direct: true` at its top-level path, as for root dependencies today.
- `rootDependencies` adds the runtime names of each workspace folder entry. The unused rule then judges workspace runtime dependencies against the repo-wide import read.

## Acceptance Criteria
- [ ] AC-1: Workspace dependency
  - Given a lockfile whose `packages/api` entry declares `express`
  - When it parses
  - Then `node_modules/express` reads `direct: true`
- [ ] AC-2: Hoisted copy only
  - Given a workspace dependency installed under `packages/api/node_modules`
  - When it parses
  - Then that copy reads `direct: true` too
- [ ] AC-3: No workspaces
  - Given a lockfile with no workspace entries
  - When it parses
  - Then each `direct` flag matches 0.13.0

## Dependencies
- None.
