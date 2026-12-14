---
title: "Requirement: REQ-104 - C++ inventory"
summary: "conan.lock, conanfile.txt, and vcpkg.json parse into package records."
status: "active"
version: "0.33.0"
---
# Requirement: REQ-104 - C++ inventory

**Feature:** 0000051-cpp-inventory
**Source:** US-100
**Priority:** must-have

## User Story

As a repo owner, I see each package from `conan.lock`, `conanfile.txt`, or `vcpkg.json` in the report and the SBOM.

## Functional Requirements
- Each Conan ref with an exact version gives one record. Build and Python refs give dev records.
- Each vcpkg dependency gives one record, with its version from `overrides`, `version>=`, or the baseline.
- Conan records take `pkg:conan` URLs, and vcpkg records take `pkg:generic` URLs.

## Acceptance Criteria
- [ ] AC-1: Conan records
  - Given a Conan 2 lockfile, a Conan 1 lockfile, and a `conanfile.txt` with a range ref
  - When each parses
  - Then each exact ref gives one record, and the note counts the range ref
- [ ] AC-2: vcpkg records
  - Given a `vcpkg.json` with overrides, a minimum, a host tool, and a baseline
  - When it parses
  - Then each dependency gives one record with the version the rules pick
- [ ] AC-3: Refusal and SBOM
  - Given a Conan ref or vcpkg entry in another form
  - When it parses
  - Then a lockfile error quotes no input text, and valid records take their purl types

## Dependencies
- None.
