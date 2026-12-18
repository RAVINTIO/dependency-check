---
title: "Requirement: REQ-146 - SARIF output"
summary: "Write one SARIF 2.1.0 file per scanned repo."
status: "active"
version: "0.64.0"
---
# Requirement: REQ-146 - SARIF output

**Feature:** 0000084-sarif-output
**Source:** US-142
**Priority:** must-have

## User Story

As a repo owner, I upload the scan's SARIF file to GitHub code scanning and see each warn and block finding as an alert.

## Functional Requirements
- Each scanned repo gets one SARIF 2.1.0 file.
- Each warn or block finding becomes one result.
- `--no-sarif` skips the files.

## Acceptance Criteria
- [ ] AC-1: Results
  - Given a scanned repo with one block finding, one warn finding, and one info finding
  - When the scan writes its files
  - Then the SARIF file holds two results, at levels `error` and `warning`
- [ ] AC-2: Rules, locations, and fingerprints
  - Given a finding on a package from `package-lock.json`
  - When the SARIF file builds twice
  - Then the result names the check id as its rule and the lockfile as its location
  - And both builds give the same fingerprint
- [ ] AC-3: Opt out and failure
  - Given `--no-sarif`, or a SARIF write that fails
  - When the scan ends
  - Then no SARIF file exists
  - And a failed write exits with the usage code

## Dependencies
- None.
