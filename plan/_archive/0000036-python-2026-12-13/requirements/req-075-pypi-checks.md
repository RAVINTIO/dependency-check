---
title: "Requirement: REQ-075 - PyPI checks"
summary: "PyPI packages get OSV advisories, hash findings, and pkg:pypi SBOM entries."
status: "active"
version: "0.18.0"
---
# Requirement: REQ-075 - PyPI checks

**Feature:** 0000036-python
**Source:** US-071
**Priority:** must-have

## User Story

As a repo owner, I see PyPI advisories, hash findings, and `pkg:pypi` SBOM entries.

## Functional Requirements
- The OSV query takes its ecosystem from the adapter of each record. The cache key keeps ecosystems apart.
- The known-vulnerability check serves `npm` and `pypi`. Fix versions read only entries of the same ecosystem and normal name.
- The SBOM writes `pkg:pypi/{name}@{version}` for PyPI packages, with SHA-256 hashes.

## Acceptance Criteria
- [ ] AC-1: OSV
  - Given a PyPI package and an npm package with one name and version
  - When the check runs
  - Then OSV gets one `PyPI` and one `npm` query, and each keeps its own advisories
- [ ] AC-2: SBOM
  - Given a PyPI package with a hash
  - When the SBOM writes
  - Then its component has a `pkg:pypi` URL and a SHA-256 hash
- [ ] AC-3: Hash finding
  - Given a PyPI package with no hash
  - When the scan runs
  - Then `integrity-missing` warns

## Dependencies
- REQ-073 and REQ-074 for the records.
