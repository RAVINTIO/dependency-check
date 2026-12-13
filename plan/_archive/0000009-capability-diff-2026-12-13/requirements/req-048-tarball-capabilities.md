---
title: "Requirement: REQ-048 - tarball capabilities"
summary: "Find the capabilities and code size of each tarball in memory, and cache one summary per tarball."
status: "active"
version: "0.10.0"
---
# Requirement: REQ-048 - tarball capabilities

**Feature:** 0000009-capability-diff
**Source:** US-043
**Priority:** must-have

## User Story

As a repo owner, I get the capabilities and code size of each downloaded tarball, read in memory.

## Functional Requirements
- `lib/capabilities.mjs` exports `CAPABILITIES` and `findCapabilities(text)`, which returns the set of capabilities that the design table matches.
- The tar walker passes each regular file's path and bytes to a visitor. `listTar` keeps its output.
- The tarball client exposes `summary(name, version, sha512Hex)`, which resolves to `{ files, capabilities, codeBytes }`.
  - `codeBytes` sums the sizes of `.js`, `.cjs`, and `.mjs` files.
  - Each such file up to 5,000,000 bytes feeds the scan. A larger one adds its bytes but no capability.
- `files()` reads the same cached summary, so one download serves both. The cache keeps no file contents.

## Acceptance Criteria
- [ ] AC-1: Patterns
  - Given text with `require("node:child_process")`, `eval(x)`, and `_0xabc123`
  - When `findCapabilities` runs
  - Then it returns child process, dynamic code, and obfuscation
- [ ] AC-2: Summary
  - Given a tarball with `index.js` that requires `https`, and `README.md` that mentions `fs`
  - When the client reads it
  - Then the summary holds network only, and the code bytes of `index.js`
- [ ] AC-3: One download
  - Given `files()` and `summary()` on one tarball
  - When both run
  - Then the registry gets 1 request

## Dependencies
- None.
