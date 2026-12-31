---
title: "Requirement: REQ-184 - Obfuscated install block"
summary: "The scanner decodes the code that an install script runs and blocks a hidden shell or network payload."
status: "active"
version: "0.93.0"
---
# Requirement: REQ-184 - Obfuscated install block

**Feature:** 0000121-obfuscated-install
**Source:** US-180
**Priority:** must-have

## User Story

As a maintainer, I see a block when an install script hides a shell or network payload, so that it never runs.

## Functional Requirements
- `hidesPayload(text)` folds the code argument of `eval`, `Function`, `new Function`, and `vm` run calls.
- Decoded text that loads `child_process` or a network module counts. Decoded text that hides a payload counts, up to depth 3.
- `summariseTar` reads `package.json` and lists `hiddenInstallFiles`. A listed file is one that an install script runs with `node`, or `package.json` for inline `node -e` code.
- The identity check blocks a version with an install script and a listed file, at 100 points.
- The corpus floor for `obfuscated-install` is precision 1 and recall 0.66.

## Acceptance Criteria
- [ ] AC-1: Decode a run call
  - Given a file whose `eval` or `Function` code decodes to a `child_process` or network load
  - When `hidesPayload` reads it
  - Then it returns true
  - But a decoded data string or a plain `eval` returns false
- [ ] AC-2: List and block install payloads
  - Given a tarball whose `postinstall` runs a file that hides a payload
  - When the identity check reads the version
  - Then it blocks, and a failed read gives an info finding
- [ ] AC-3: Score the rule
  - Given the benchmark corpus
  - When the benchmark runs
  - Then `obfuscated-install` meets precision 1 and recall 0.66

## Dependencies
- None.
