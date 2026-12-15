---
title: "Requirement: REQ-119 - PyPI checks"
summary: "The licence and maintenance checks serve PyPI packages from the PyPI JSON API."
status: "active"
version: "0.40.0"
---
# Requirement: REQ-119 - PyPI checks

**Feature:** 0000055-pypi-registry-checks
**Source:** US-115
**Priority:** must-have

## User Story

As a Python project owner, I see licence and maintenance findings for PyPI packages.

## Functional Requirements
- A PyPI client reads `https://pypi.org/pypi/{name}/{version}/json` once per version per scan.
- The licence check judges the licence expression, a licence id, classifiers, or the raw text, in that order.
- The maintenance check warns on a yanked version and reads Scorecard for a GitHub project.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a PyPI package whose JSON names a licence expression, a licence id, or classifiers
  - When the licence check runs
  - Then it judges the licence it reads, with classifiers joined by `OR`
- [ ] AC-2: Yanked
  - Given a PyPI version marked yanked
  - When the maintenance check runs
  - Then it gives a warn with the reason "version yanked on PyPI"
- [ ] AC-3: Failed read
  - Given a PyPI read that fails
  - When both checks run
  - Then the licence check gives no finding and the maintenance check gives an info finding

## Dependencies
- None.
