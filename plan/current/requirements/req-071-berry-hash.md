---
title: "Requirement: REQ-071 - berry hash"
summary: "A Yarn 2+ package gets 0-point info findings for its missing npm hash and its registry identity, not a 20-point warn."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-071 - berry hash

**Feature:** 0000052-pnpm-yarn-berry
**Source:** US-067
**Priority:** must-have

## User Story

As a repo owner, I see a Yarn 2+ package get an info finding for its hash, not a 20-point warn.

## Functional Requirements
- `unhashedSource` returns `Yarn 2+` for a package whose `resolved` is a Berry resolution, `name@protocol:...`.
- `integrity-missing` gives a 0-point info finding: `Yarn 2+ entry: the lockfile holds a Yarn checksum, not an npm integrity hash`.
- Registry identity skips the package with its info finding, as for other unhashed sources.
- An npm, git, `file:`, or `link:` `resolved` value keeps its 0.15.0 outcome.

## Acceptance Criteria
- [ ] AC-1: Integrity
  - Given a package with `resolved` `a@npm:1.0.0` and no integrity
  - When `integrity-missing` runs
  - Then it gives one 0-point info finding with the Yarn 2+ reason
- [ ] AC-2: Identity
  - Given the same package
  - When registry identity runs
  - Then it sends no request and gives one info finding
- [ ] AC-3: Others
  - Given a registry URL, a git URL, and a `file:` value
  - When `unhashedSource` runs
  - Then each returns its 0.15.0 value

## Dependencies
- REQ-070 for the Berry `resolved` value.
