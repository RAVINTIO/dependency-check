---
title: "Requirement: REQ-144 - PyPI weekly downloads"
summary: "Weigh young PyPI packages by their pypistats.org downloads."
status: "active"
version: "0.62.0"
---
# Requirement: REQ-144 - PyPI weekly downloads

**Feature:** 0000082-weekly-download-sources
**Source:** US-140
**Priority:** must-have

## User Story

As a Python project owner, I see a warn on a young package with a download spike or with heavy downloads and no dependents.

## Functional Requirements
- The PyPI stats client reads weekly and monthly downloads from pypistats.org for a young package.

## Acceptance Criteria
- [ ] AC-1: Spike or unused
  - Given a PyPI package first published 60 days before the scan
  - When pypistats reports 6,000 last week and 8,000 last month
  - Then the reputation check warns at 10 points for the spike
  - And a package with 20,000 weekly downloads and 0 dependents warns at 10 points
- [ ] AC-2: Old package
  - Given a PyPI package first published 3 years before the scan
  - When the reputation check runs
  - Then it sends no pypistats request
- [ ] AC-3: Failed read
  - Given a pypistats read that fails or answers 404
  - When a 20-day-old package with 0 dependents runs
  - Then the no-dependents rule warns at 5 points

## Dependencies
- None.
