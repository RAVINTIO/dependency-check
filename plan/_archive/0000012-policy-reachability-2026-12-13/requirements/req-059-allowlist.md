---
title: "Requirement: REQ-059 - allowlist"
summary: "Allow a package or one version for a run, keep blocks, and wire the import reader and flags into the scan."
status: "active"
version: "0.13.0"
---
# Requirement: REQ-059 - allowlist

**Feature:** 0000012-policy-reachability
**Source:** US-055, US-052
**Priority:** must-have

## User Story

As a repo owner, I allow a package or one version for a run, while blocks still block.

## Functional Requirements
- `runScan` takes `allowPackages`, a list of `NAME` or `NAME@VERSION` entries.
- A matching package version with no block finding decides `allow`. It gains an `info` finding with check id `allowlist`.
- A matching package version with a block finding keeps `block`. The score never changes.
- `scanLockfile` reads the imports of each scanned repo and stores `importScan` on its entry. `importScan` holds `status`, and `files` or `reason`.
- `runScan` takes `imports`, true by default. With false, it reads no source and sends no archive request.
- The CLI takes `--allow-package SPEC`, repeatable, and `--no-imports`.

## Acceptance Criteria
- [ ] AC-1: Allow
  - Given `--allow-package left` and a package `left` that warns
  - When the scan runs
  - Then `left` decides `allow` with an allowlist finding
- [ ] AC-2: Block stays
  - Given `--allow-package bad@1.0.0` and malware on `bad@1.0.0`
  - When the scan runs
  - Then `bad` decides `block`
- [ ] AC-3: Flags
  - Given `--no-imports`
  - When the CLI runs
  - Then it sends no archive request, and each scanned repo entry records the skip

## Dependencies
- REQ-057 and REQ-058.
