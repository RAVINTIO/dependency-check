---
title: "Requirement: REQ-051 - npm search client"
summary: "Read the weekly and monthly downloads and the dependents count of one exact package name from the npm registry search endpoint."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-051 - npm search client

**Feature:** 0000010-reputation
**Source:** US-046
**Priority:** must-have

## User Story

As a repo owner, I get the weekly and monthly downloads and the dependents count of each young package.

## Functional Requirements
- `stats(name)` sends `GET /-/v1/search?text={name}&size=5` to the registry, with `Accept: application/json` and no token.
- It keeps only the result whose `package.name` equals the name.
- It returns `{ found: true, weekly, monthly, dependents }`, or `{ found: false }` when no result matches.
- Each number must be a whole number of 0 or more. A `dependents` string of digits counts. Any other value becomes null.
- A body over 1,000,000 bytes or one that is not a JSON object gives a `size` or `format` error.
- A 429, a 5xx answer, or a network failure stops later calls in the run. Other statuses fail only their name.
- The client caches one promise per name for the run.

## Acceptance Criteria
- [ ] AC-1: Exact match
  - Given a search answer whose first result has a different name and whose second matches
  - When the client reads the name
  - Then it returns the second result's numbers
- [ ] AC-2: Run-wide failure
  - Given a 429 answer for one name
  - When the client reads a second name
  - Then it rejects with the first failure and sends no second call
- [ ] AC-3: Hostile answer
  - Given a result with negative, fractional, or text numbers
  - When the client reads it
  - Then each such number becomes null

## Dependencies
- None.
