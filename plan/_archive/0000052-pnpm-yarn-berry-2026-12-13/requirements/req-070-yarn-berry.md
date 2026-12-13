---
title: "Requirement: REQ-070 - yarn berry"
summary: "A Yarn 2+ yarn.lock parses into npm packages, with dev flags from package.json through the classic Yarn graph rules."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-070 - yarn berry

**Feature:** 0000052-pnpm-yarn-berry
**Source:** US-066
**Priority:** must-have

## User Story

As a repo owner, I see a Yarn 2+ `yarn.lock` scanned, with direct and dev flags from `package.json`.

## Functional Requirements
- A `yarn.lock` with `__metadata` goes to the Berry reader. Its `version` 4 to 10 parses. Any other fails with `Yarn lockfile version {v} is not supported`.
- A key splits at `, ` into descriptors. A dependency value with no protocol gains `npm:`.
- A `workspace:`, `link:`, `portal:`, or `file:` resolution gives no record, but its edges count.
- A `patch:` resolution gives no record. An edge leads to its inner descriptor.
- Any other resolution gives a record named by the resolution, with `version`, `resolved` set to the resolution, and integrity null.
- Direct, dev, depth, and the workspace note follow ADR-0027. A root range matches its key with or without `npm:`.
- The `BERRY_REASON` unread reason goes.

## Acceptance Criteria
- [ ] AC-1: Entries
  - Given a Berry lockfile with an npm entry, a workspace entry, and a patch entry
  - When it parses
  - Then only the npm entry and the patch's inner entry give records
- [ ] AC-2: Dev reach
  - Given a manifest with `a` in `dependencies` and `b` in `devDependencies`, where both need `c`, and `b` alone needs `d`
  - When it parses
  - Then `a` and `c` read not dev, and `b` and `d` read dev
- [ ] AC-3: Version
  - Given `__metadata` version 3
  - When it parses
  - Then it fails with `Yarn lockfile version 3 is not supported`

## Dependencies
- REQ-068 for the YAML read.
