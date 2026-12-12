---
title: "Requirement: REQ-002 - lockfile inventory"
summary: "Fetch and parse the npm lockfile into one record per package version."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-002 - lockfile inventory

**Feature:** 0000001-scan-skeleton
**Source:** US-002
**Priority:** must-have

## User Story

As a repo owner, I see every direct and transitive npm package version per repo, so that each version gets its own score.

## Functional Requirements
- `fetchLockfile({ token, fetch, apiBase, repo })` calls `GET /repos/{owner}/{repo}/contents/package-lock.json?ref={defaultBranch}` with `Accept: application/vnd.github.raw+json`.
- It returns the lockfile text, or `null` on a 404 response.
- `parseLockfile(text)` returns `{ lockfileVersion, packages }` for `lockfileVersion` 2 or 3.
- Each package record holds `name`, `version`, `path`, `integrity`, `resolved`, `direct`, `dev`, and `depth`.
- `depth` counts the `node_modules/` segments in the path. `direct` is true at depth 1 when the root entry lists the installed name from the path. An npm alias keeps its real name in `name`.
- The parser skips the root entry, workspace entries with no `node_modules/` segment, `link: true` entries, and entries with no `version`.
- Invalid JSON, a missing `packages` map, an entry that is not an object, or `lockfileVersion` below 2 raises `LockfileError` with the reason.

## Acceptance Criteria
- [ ] AC-1: Version 3 lockfile
  - Given a v3 lockfile with a direct scoped package, a dev package, and a nested transitive package
  - When `parseLockfile` runs
  - Then each record holds the right name, version, integrity, direct, dev, and depth
- [ ] AC-2: Empty package map
  - Given a v3 lockfile whose `packages` map holds only the root entry
  - When `parseLockfile` runs
  - Then it returns an empty `packages` list
- [ ] AC-3: Unsupported lockfile
  - Given a v1 lockfile
  - When `parseLockfile` runs
  - Then it raises `LockfileError` that names lockfile version 1

## Dependencies
- REQ-001 supplies the repo and its default branch.

## Input Validation

- [ ] Input source: lockfile text from the GitHub contents API or a local file
- [ ] Allowed character pattern: any JSON. Package names and versions pass to the report as JSON strings only.
- [ ] maximum length: 50,000,000 characters. The parser raises `LockfileError` on larger input.
- [ ] Failure behaviour: raise `LockfileError`. The scan marks the repo as skipped with the reason.
- [ ] Logging policy: the raw lockfile is never logged.
