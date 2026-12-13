---
title: "Requirement: REQ-056 - SBOM"
summary: "Write a CycloneDX 1.5 JSON SBOM per scanned repo, and wire the licence check and flags into the scan."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-056 - SBOM

**Feature:** 0000011-licence-sbom
**Source:** US-051
**Priority:** must-have

## User Story

As a repo owner, I get a CycloneDX SBOM per scanned repo.

## Functional Requirements
- `buildSbom(repo, report)` returns a CycloneDX 1.5 JSON object with one component per package entry.
- Each component holds `type: library`, `name`, `version`, `purl`, `bom-ref`, `hashes` from the integrity, and `licenses`.
- A licence that parses as one id becomes `{ license: { id } }`. A compound one becomes `{ expression }`. Text that does not parse becomes `{ license: { name } }`.
- `writeSboms(report, outDir, stem)` writes one file per scanned repo as `{stem}-sbom-{slug}.cdx.json`, with mode 0600, never replacing a file.
- The slug keeps letters, digits, dots, and hyphens from the repo name.
- `runScan` adds the licence check, with `allowLicences`. The CLI takes `--allow-licence ID`, repeatable, and `--no-sbom`.

## Acceptance Criteria
- [ ] AC-1: Components
  - Given a scanned repo with 2 packages
  - When the SBOM builds
  - Then it holds 2 components with purls, SHA-512 hashes in hex, and licences
- [ ] AC-2: Files
  - Given 2 scanned repos and 1 skipped repo
  - When the CLI runs
  - Then it writes 2 SBOM files with mode 0600 and prints each path
- [ ] AC-3: Flags
  - Given `--no-sbom` and `--allow-licence GPL-3.0-only`
  - When the CLI runs
  - Then it writes no SBOM, and a GPL package gets no licence finding

## Dependencies
- REQ-054 and REQ-055.
