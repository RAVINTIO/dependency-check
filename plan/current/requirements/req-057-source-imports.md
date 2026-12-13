---
title: "Requirement: REQ-057 - source imports"
summary: "Read the package names that the source of each repo imports, from a local folder or the GitHub archive."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-057 - source imports

**Feature:** 0000012-policy-reachability
**Source:** US-052
**Priority:** must-have

## User Story

As a repo owner, I see whether the scan read my source imports.

## Functional Requirements
- `importedPackages(text)` returns the package names that one source file loads with `import`, `export from`, `import()`, `require()`, or `require.resolve()`.
- A subpath maps to its package: `lodash/fp` gives `lodash`, and `@scope/pkg/x` gives `@scope/pkg`.
- Relative paths, absolute paths, `node:` built-ins, and bare Node built-in names give no package.
- `scriptPackages(manifest)` returns each word of the root `package.json` scripts that could name a package.
- `readFolderImports(dir)` walks a folder without following links. It skips `node_modules`, `.git`, and hidden folders.
- `fetchArchiveImports({ fetch, apiBase, token, owner, repo })` reads the default branch archive.
  - It sends the token to the API host only. It follows the redirect by hand with no Authorization header.
- Both readers read `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, `.tsx`, `.vue`, and `.svelte` files of 1 MB at most.
- Both readers stop at 20,000 source files. The archive reader stops at 64 MB compressed and 256 MB unpacked.
- Each reader returns `{ status: 'read', files, names }` or `{ status: 'skipped', reason }`. The reason holds constants only.
- A read that finds no source file gives a skip, so a lockfile-only folder flags nothing.

## Acceptance Criteria
- [ ] AC-1: Import forms
  - Given a file with static, dynamic, `require`, and subpath imports
  - When the reader parses it
  - Then it returns each package name once
- [ ] AC-2: Folder walk
  - Given a folder with `node_modules`, a link, and a 2 MB file
  - When the walk runs
  - Then it reads none of them
- [ ] AC-3: Archive
  - Given a fake API that redirects to an archive host
  - When the archive reader runs
  - Then the archive request holds no Authorization header, and the names match the archive files

## Dependencies
- None.
