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
  - the `repository.directory` when the tree holds a `package.json` in it
  - else the folder with a `package.json` whose tarball files match the most, counting only files that npm does not add itself
  - else, on a tie or no match, the first candidate whose `package.json` name equals the package name
- `injectedFiles(files, tree, folder)` returns each tarball file absent from the source when one of these holds:
  - its folder holds a source file
  - it sits at the root with a `.js`, `.cjs`, `.mjs`, `.sh`, `.node`, `.py`, `.exe`, `.bat`, or `.ps1` extension
- It never flags `.d.ts`, `.d.mts`, `.d.cts`, `.map`, or `.tsbuildinfo` files, or npm's own files such as `LICENSE`, `README`, `CHANGELOG`, and `package.json`.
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
