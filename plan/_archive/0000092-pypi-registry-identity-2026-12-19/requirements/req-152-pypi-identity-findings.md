---
title: "Requirement: REQ-152 - PyPI identity findings"
summary: "Block a PyPI record whose package or version PyPI doesn't list."
status: "active"
version: "0.70.0"
---
# Requirement: REQ-152 - PyPI identity findings

**Feature:** 0000092-pypi-registry-identity
**Source:** US-148
**Priority:** must-have

## User Story

As a Python project owner, I see a block when PyPI lacks a locked version, so that I catch removed malware.

## Functional Requirements
- A PyPI project client reads `pypi.org/pypi/{name}/json` once per name per run.
- The registry-identity check covers PyPI records resolved from PyPI or with no `resolved` value.

## Acceptance Criteria
- [ ] AC-1: Package or version missing
  - Given a PyPI record whose project answers 404
  - When the registry-identity check runs
  - Then it blocks at 80 points
  - And a version missing from `releases`, or listed with no files, also blocks at 80 points
- [ ] AC-2: Other source or failed read
  - Given a PyPI record resolved from git or another host
  - When the registry-identity check runs
  - Then it gives an `info` finding and sends no request
  - And a failed read gives an `info` finding
- [ ] AC-3: Corpus audit
  - Given the malicious corpus in `test/fixtures/corpus/`
  - When `audit.mjs` runs live
  - Then it flags 5 of 5 PyPI records

## Dependencies
- None.
