---
title: "Requirement: REQ-061 - lockfile search"
summary: "Find and scan every lockfile in a repo tree or local folder, and record each one in the report."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-061 - lockfile search

**Feature:** 0000034-ecosystem-adapters
**Source:** US-056
**Priority:** must-have

## User Story

As a repo owner, I see every lockfile in my repo scanned, with its path.

## Functional Requirements
- `listTree({ token, fetch, apiBase, repo })` sends one `GET /repos/{owner}/{repo}/git/trees/{ref}?recursive=1` call. The ref is the default branch, or `HEAD` when the repo record gives none.
  - It returns the blob paths and the `truncated` flag. A 404 or 409 gives an empty tree.
- `fetchLockfile` takes a `path`. It encodes each segment and refuses an empty, `.`, or `..` segment.
- `findLockfiles(paths)` keeps the paths whose base name matches an adapter and that hold no `node_modules` segment. It sorts them and keeps the first 100. It returns the rest as overflow.
- `walkLockfiles(dir)` walks a local folder without following links. It skips `node_modules` and `.git`, and stops at 200,000 entries.
- A truncated tree, an incomplete walk, or a failed tree call records one skip per lockfile name, with a `**` path such as `**/package-lock.json`. The scan still reads each listed lockfile.
- Each lockfile gets its own check context, with its own direct set. The import read runs once per repo.
- Each repo entry holds `lockfiles`, a list of `{ path, ecosystem, status, reason? }`. Each package holds `ecosystem` and `lockfile`.
- A repo entry reads `scanned` when at least one lockfile scans. Otherwise it reads `skipped`, with `no lockfile` or the first lockfile reason.

## Acceptance Criteria
- [ ] AC-1: Monorepo folder
  - Given a folder with a root lockfile, a `packages/api` lockfile, and a `node_modules` lockfile
  - When the scan runs
  - Then the report lists two lockfiles, and each package names its lockfile
- [ ] AC-2: GitHub tree
  - Given a fake tree with two lockfiles
  - When the scan runs
  - Then it sends one tree call and two contents calls, with the token to the API host only
- [ ] AC-3: Bounds
  - Given a truncated tree, or 101 lockfiles
  - When the scan runs
  - Then the report records a skip for the unread part

## Dependencies
- REQ-060 for the adapter lookup.
