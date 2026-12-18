---
title: "Requirement: REQ-151 - Malicious corpus audit"
summary: "Record recent OSV malware records, scan them live, and file each miss."
status: "active"
version: "0.69.0"
---
# Requirement: REQ-151 - Malicious corpus audit

**Feature:** 0000089-malicious-corpus-audit
**Source:** US-147
**Priority:** must-have

## User Story

As a maintainer, I rerun the audit and see which checks catch recent malware without its advisory.

## Functional Requirements
- A recorder reads recent `MAL-` records from the OSV bucket and writes one corpus file.
- An audit script scans the corpus live and classifies each package.
- A pure `classify` function decides caught or missed from a scan report.

## Acceptance Criteria
- [ ] AC-1: Recorder
  - Given the OSV bucket lists for npm and PyPI
  - When the maintainer runs the recorder
  - Then it writes 10 npm and 5 PyPI records, each with an id, a name, and one malicious version
- [ ] AC-2: Audit
  - Given the committed corpus
  - When the maintainer runs the audit
  - Then each package shows its decision and the checks that warn or block, apart from `known-vulnerability`
- [ ] AC-3: Misses
  - Given a package that no other check flags
  - When the audit classifies it
  - Then it counts as a miss
  - And each miss goes to a backlog entry for its ecosystem and gap

## Dependencies
- None.
