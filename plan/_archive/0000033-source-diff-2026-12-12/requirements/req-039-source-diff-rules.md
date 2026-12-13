---
title: "Requirement: REQ-039 - source diff rules"
summary: "Find the package folder in the source, and flag tarball files absent from it beside source files or at the root."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-039 - source diff rules

**Feature:** 0000033-source-diff
**Source:** US-037
**Priority:** must-have

## User Story

As a repo owner, I see a warn for tarball files absent from the source, so that I catch an injected file.

## Functional Requirements
- `packageFolder(files, tree, { directory, nameOf })` in `lib/checks/source-diff.mjs` finds the folder:
  - the `repository.directory` when the best file match or a matching `package.json` name backs it
  - else the one folder whose files match at least half the tarball files, counting only files that npm does not add itself
  - else the first folder whose `package.json` name equals the package name, best matches first, with 20 names at most
- `injectedFiles(files, tree, folder)` returns each tarball file absent from the source whose source folder holds a file with the same extension.
- It never flags `.d.ts`, `.d.mts`, `.d.cts`, `.map`, or `.tsbuildinfo` files, the root `package.json`, or npm doc files such as `LICENSE` and `README.md`.
- It never flags a compiled script whose TypeScript sits beside it or at the same path under `src/`.
- `createSourceDiffCheck` gives a `warn` worth 40 points with the count of flagged files, or no finding.
- A missing folder, or a failed tarball or tree call, gives a 0-point info finding. A hash failure gives no finding.

## Acceptance Criteria
- [ ] AC-1: Injected file
  - Given `lib/index.js` in the source and `lib/index.js` and `lib/extra.js` in the tarball
  - When the check runs
  - Then it gives a `warn` worth 40 points for 1 file
- [ ] AC-2: Build output
  - Given a tarball with `dist/index.js`, `dist/index.d.ts`, `index.js.map`, and `LICENSE`, and a source without `dist/`
  - When the check runs
  - Then it gives no finding
- [ ] AC-3: Folder
  - Given a monorepo where only `package.json` names tell 2 folders apart
  - When `packageFolder` runs
  - Then it picks the folder whose name matches

## Dependencies
- REQ-037 and REQ-038.
