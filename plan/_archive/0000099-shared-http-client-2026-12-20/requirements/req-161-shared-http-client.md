---
title: "Requirement: REQ-161 - Shared HTTP client"
summary: "One shared GET and promise cache for nine registry clients."
status: "active"
version: "0.76.0"
---
# Requirement: REQ-161 - Shared HTTP client

**Feature:** 0000099-shared-http-client
**Source:** US-156
**Priority:** must-have

## User Story

As a maintainer, I change GET and cache behaviour in one module.

## Functional Requirements
- `http-get.mjs` serves the nine registry clients in the brief.

## Acceptance Criteria
- [ ] AC-1: Shared GET
  - Given a registry answer of 200, 404, or another status
  - When `getBody` reads it
  - Then it gives the capped body, `GONE`, or a status error, and releases any unread body
- [ ] AC-2: No copies
  - Given the nine clients
  - When a search runs for a private GET or promise cache
  - Then it finds none
- [ ] AC-3: No behaviour change
  - Given the existing suite and the mutation runner
  - When they run on the moved clients
  - Then every test passes unchanged and each score stays within one point

## Dependencies
- None.
