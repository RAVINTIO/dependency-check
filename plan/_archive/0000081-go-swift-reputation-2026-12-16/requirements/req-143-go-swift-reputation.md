---
title: "Requirement: REQ-143 - Go and Swift reputation"
summary: "Weigh young Go and Swift packages by the stars and forks of their repo."
status: "active"
version: "0.61.0"
---
# Requirement: REQ-143 - Go and Swift reputation

**Feature:** 0000081-go-swift-reputation
**Source:** US-139
**Priority:** must-have

## User Story

As a Go or Swift project owner, I see a warn on a new package whose repo has no stars and no forks.

## Functional Requirements
- A Go stats client reads deps.dev publish times and, for a young module, deps.dev repo stars and forks.
- A Swift stats client reads the GitHub repo creation time, stars, and forks.
- The reputation check warns on a new package whose repo has no stars and no forks.

## Acceptance Criteria
- [ ] AC-1: New and unstarred
  - Given a Go module first published 20 days before the scan
  - When deps.dev reports 0 stars and 0 forks for its repo
  - Then the reputation check warns at 5 points
  - And a Swift repo created 20 days before the scan with 0 stars and 0 forks warns the same way
- [ ] AC-2: Older or starred
  - Given a Go module first published 3 years before the scan
  - When the reputation check runs
  - Then it gives no finding and sends no project read
  - And a young package whose repo has a star gives no finding
- [ ] AC-3: Failed read
  - Given a deps.dev or GitHub read that fails
  - When the reputation check runs
  - Then it gives an `info` finding

## Dependencies
- None.
