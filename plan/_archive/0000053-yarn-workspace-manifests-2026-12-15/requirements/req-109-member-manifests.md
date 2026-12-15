---
title: "Requirement: REQ-109 - Member manifests"
summary: "Each workspace member package.json joins the direct set and the dev roots."
status: "active"
version: "0.35.0"
---
# Requirement: REQ-109 - Member manifests

**Feature:** 0000053-yarn-workspace-manifests
**Source:** US-105
**Priority:** must-have

## User Story

As a repo owner, I see workspace members' dependencies as direct, with dev flags.

## Functional Requirements
- The root manifest keeps its workspace globs and its name.
- Globs match member `package.json` paths below the lockfile folder.
- Member fields merge into the root manifest.

## Acceptance Criteria
- [ ] AC-1: Direct and dev
  - Given a workspace root and two members with runtime and dev dependencies
  - When the yarn lockfile parses with the merged manifest
  - Then member dependencies read direct, and dev-only packages read dev
- [ ] AC-2: Glob forms
  - Given globs with `*`, `**`, and `!`
  - When the matcher runs over a path list
  - Then it returns the member paths those globs pick
- [ ] AC-3: Own names
  - Given a member that another member depends on
  - When the manifests merge
  - Then the member name leaves the direct set

## Dependencies
- None.
