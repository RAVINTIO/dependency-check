---
title: "Requirement: REQ-052 - reputation rules"
summary: "Weigh the downloads and dependents of each package created in the last 365 days."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-052 - reputation rules

**Feature:** 0000010-reputation
**Source:** US-047
**Priority:** must-have

## User Story

As a repo owner, I see points when a young package's downloads spike or nothing depends on a popular one.

## Functional Requirements
- The check covers each entry that the registry identity check covers, whose packument `time.created` falls in the last 365 days.
- A creation date in the future, or one that does not parse, gives no call and no finding.
- Rules, in this order:
  - a spike: age 30 days or more, 1,000 or more monthly downloads, and weekly downloads over half the monthly count: `warn`, 10 points
  - unused popularity: 10,000 or more weekly downloads and 0 dependents: `warn`, 10 points. A standalone version, with a `bin`, `os`, or `cpu` field, skips it.
- A name under 2 or over 64 characters gives no call, as the search refuses it.
- A null number skips its rule.
- A failed search gives 1 info finding, `reputation lookup failed ({kind})`.
- `prepare` sends at most 4 calls at once and never throws.
- The check does nothing when the scan turns it off.

## Acceptance Criteria
- [ ] AC-1: Spike
  - Given a package 60 days old with 2,000 monthly and 1,500 weekly downloads
  - When the check runs
  - Then it gives a `warn` worth 10 points
- [ ] AC-2: Both signs
  - Given a package 60 days old with 40,000 monthly and 30,000 weekly downloads and 0 dependents
  - When the check runs
  - Then it gives 2 warns worth 10 points each, and the version decides `warn`
- [ ] AC-3: No call
  - Given a package 400 days old and a private-host entry
  - When the check runs
  - Then it sends no search call and gives no finding

## Dependencies
- REQ-051.
