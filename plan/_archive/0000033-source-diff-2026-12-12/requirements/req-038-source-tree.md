---
title: "Requirement: REQ-038 - source tree"
summary: "List the paths of a GitHub repo at a commit, and read package.json names, once per run."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-038 - source tree

**Feature:** 0000033-source-diff
**Source:** US-036
**Priority:** must-have

## User Story

As a repo owner, I get the file list of the source commit once per scan, so that the scanner can compare it.

## Functional Requirements
- `createSourceTreeClient({ fetch, apiBase, token })` in `lib/source-tree.mjs` returns `{ paths(repo, sha), packageName(repo, sha, folder) }`. `repo` is `https://github.com/{owner}/{repo}`.
- `paths` sends `GET {apiBase}/repos/{owner}/{repo}/git/trees/{sha}?recursive=1` and resolves to a `Set` of blob paths.
- `packageName` sends `GET {apiBase}/repos/{owner}/{repo}/contents/{folder}/package.json?ref={sha}` with the raw media type. It resolves to the `name` string, or null.
- The client sends a token only when the caller gives one, and only to `apiBase`. It reads at most 50 MB and aborts after 30 seconds.
- The client caches each call for the run. Concurrent calls share one request.
- A truncated tree, a non-2xx answer, or a bad body rejects with `SourceTreeError`. A 403 or 429 rate limit fails every later call in the run.

## Acceptance Criteria
- [ ] AC-1: Tree
  - Given a tree answer with 2 blobs and 1 tree entry
  - When `paths` runs twice
  - Then it resolves to the 2 blob paths and sends 1 request
- [ ] AC-2: Truncated
  - Given a tree answer with `truncated: true`
  - When `paths` runs
  - Then it rejects with `SourceTreeError`
- [ ] AC-3: Token scope
  - Given a token and a call to `paths`
  - When the client sends it
  - Then the `Authorization` header goes to `apiBase`, and without a token no header goes

## Dependencies
- None.
