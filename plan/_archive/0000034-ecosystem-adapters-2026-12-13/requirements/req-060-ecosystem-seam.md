---
title: "Requirement: REQ-060 - ecosystem seam"
summary: "An adapter registry names each ecosystem's lockfiles and parser, and each check names the ecosystems it serves."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-060 - ecosystem seam

**Feature:** 0000034-ecosystem-adapters
**Source:** US-059
**Priority:** must-have

## User Story

As a maintainer, I add an ecosystem through one adapter, and each check states the ecosystems it serves.

## Functional Requirements
- `lib/ecosystems.mjs` exports `ADAPTERS`, a frozen list of adapters, and `adapterForFile(name)`.
- Each adapter holds `id`, `osvEcosystem`, `purlType`, `lockfileNames`, and `parse(text)`.
- The npm adapter has id `npm` and reads `package-lock.json` through `parseLockfile`.
- `parse` returns the lockfile packages, each with an `ecosystem` field, plus the direct names.
- Each check may hold `ecosystems`, a list of adapter ids. Every current check lists `npm`.
- `scorePackage` and `prepareChecks` skip a check whose `ecosystems` list leaves out the package's ecosystem. A check with no list serves every ecosystem.

## Acceptance Criteria
- [ ] AC-1: Adapter lookup
  - Given the file name `package-lock.json`
  - When the scan asks for its adapter
  - Then it gets the npm adapter, and an unknown name gets none
- [ ] AC-2: Check filter
  - Given a check that lists `npm` only, and a package of another ecosystem
  - When the scan scores the package
  - Then the check never runs on it
- [ ] AC-3: Stable scores
  - Given an npm repo with one root lockfile
  - When it scans
  - Then the decisions and scores match the 0.13.0 suite

## Dependencies
- None.
