---
title: "Requirement: REQ-011 - lockfile shapes"
summary: "Parse only valid lockfile shapes, match node_modules by segment, and merge duplicate package versions."
status: "active"
version: "0.3.0"
---
# Requirement: REQ-011 - lockfile shapes

**Feature:** 0000024-bug-hunt-round-1
**Source:** US-011
**Priority:** must-have

## User Story

As a repo owner, I get one correct entry per package version from any lockfile, so that the report matches what npm installs.

## Functional Requirements
- `parseLockfile` strips a leading UTF-8 BOM before it parses.
- The root must be a JSON object, and `packages` must be an object. Otherwise `LockfileError` names the shape.
- `lockfileVersion` must be the integer 2 or 3. The error names the type or the integer, never a raw string.
- A package path counts only when a segment equals `node_modules` and the name after it is a valid npm name. That name is one segment, or two for a scope.
- An entry whose `version` is not a string, or whose `name` is present and not a string, raises `LockfileError`.
- `direct` applies only to paths that start with `node_modules/`, at depth 1.
- Entries with the same name and version merge into one. The merged entry takes the lowest depth, `direct` if any copy is direct, and `dev` only if every copy is dev.

## Acceptance Criteria
- [ ] AC-1: Shapes and versions
  - Given a BOM lockfile, a `lockfileVersion` of 2.5, a top-level array, and a `packages` array
  - When each one parses
  - Then the BOM file parses, and the others raise `LockfileError` that names the shape
- [ ] AC-2: Paths and names
  - Given keys `packages/my_node_modules/a`, `node_modules/a/`, `node_modules/../../etc`, and `packages/foo/node_modules/a` with a root that lists `a`
  - When the lockfile parses
  - Then the first three give no entry, and the workspace copy is not direct
- [ ] AC-3: Duplicates merge
  - Given `node_modules/a` dev and `node_modules/b/node_modules/a` not dev, both 1.0.0
  - When the lockfile parses
  - Then one entry for `a@1.0.0` has depth 1, `direct` from the root, and `dev` false

## Dependencies
- None.
