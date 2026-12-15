---
title: "Requirement: REQ-113 - Baseline versions"
summary: "Each vcpkg port with no override or minimum reads its version from the baseline file."
status: "active"
version: "0.37.0"
---
# Requirement: REQ-113 - Baseline versions

**Feature:** 0000070-vcpkg-baseline-resolution
**Source:** US-109
**Priority:** must-have

## User Story

As a C++ project owner, I see each vcpkg port's real version.

## Functional Requirements
- The vcpkg adapter names the baseline file at the `builtin-baseline` commit.
- `parseVcpkgJson` reads each port's version from the file.

## Acceptance Criteria
- [ ] AC-1: Versions
  - Given a manifest with a baseline, and a baseline file that lists its ports
  - When the manifest parses with the file
  - Then each port reads its baseline version, with `#{port-version}` above 0
- [ ] AC-2: Spec
  - Given a manifest with a 40-hex `builtin-baseline`
  - When the adapter names its remote file
  - Then the URL is the commit path of `versions/baseline.json`
- [ ] AC-3: Local scan
  - Given a folder with a `vcpkg.json` and a reader that serves the baseline
  - When the scan runs
  - Then the report holds the baseline versions

## Dependencies
- None.
