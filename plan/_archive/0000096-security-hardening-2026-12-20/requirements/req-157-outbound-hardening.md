---
title: "Requirement: REQ-157 - Outbound path fixes"
summary: "Fix the encoding, redirect, log, and cache findings."
status: "active"
version: "0.73.0"
---
# Requirement: REQ-157 - Outbound path fixes

**Feature:** 0000096-security-hardening
**Source:** US-152
**Priority:** must-have

## User Story

As a scanner user, I scan a hostile repo without a stall, a read outside the root, or a token leak.

## Functional Requirements
- The scanner builds and sends outbound requests safely.

## Acceptance Criteria
- [ ] AC-1: Encoded URL parts
  - Given names that hold `/`, `?`, `#`, or `..`
  - When the cpp ports, pubspec hosted, Hex, NuGet, or repo archive code builds a URL
  - Then it encodes each part or rejects the name
- [ ] AC-2: No token on redirects, redacted log
  - Given a token-bearing GitHub API read
  - When the fetch runs
  - Then it follows a redirect only within the API origin
  - And each CLI log line passes through `redact`
- [ ] AC-3: Cache cap
  - Given a cached GET whose body passes the entry cap with no `content-length`
  - When the cache reads it
  - Then it stops buffering at the cap, stores nothing, and returns the full body

## Dependencies
- None.
