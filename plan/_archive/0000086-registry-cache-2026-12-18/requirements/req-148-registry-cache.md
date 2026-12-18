---
title: "Requirement: REQ-148 - Registry read cache"
summary: "Cache tokenless registry GET reads on disk for one hour."
status: "active"
version: "0.66.0"
---
# Requirement: REQ-148 - Registry read cache

**Feature:** 0000086-registry-cache
**Source:** US-144
**Priority:** must-have

## User Story

As a CI owner, I rerun a scan within the hour and it makes fewer network reads.

## Functional Requirements
- The scanner caches tokenless GET reads that answer 200 for one hour.
- `--no-cache` and `--cache-dir` control the cache.
- A cache fault never fails the scan.

## Acceptance Criteria
- [ ] AC-1: Cache hit
  - Given a tokenless GET that answered 200 under one hour ago
  - When the scan reads the same URL
  - Then it sends no request and gets the same status and body
- [ ] AC-2: Cache bypass
  - Given a read after one hour, a POST, a read with an `Authorization` header, or a 404 answer
  - When the scan reads the URL
  - Then the read goes to the network
- [ ] AC-3: Control and faults
  - Given `--no-cache`, `--cache-dir`, a corrupt entry, or a folder that can't take writes
  - When the scan runs
  - Then the flags turn the cache off or move it
  - And a fault falls back to the network with no scan failure

## Dependencies
- None.
