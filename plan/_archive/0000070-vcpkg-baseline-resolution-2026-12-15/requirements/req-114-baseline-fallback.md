---
title: "Requirement: REQ-114 - Safe fallback"
summary: "A failed baseline read keeps each label and names the cause."
status: "active"
version: "0.37.0"
---
# Requirement: REQ-114 - Safe fallback

**Feature:** 0000070-vcpkg-baseline-resolution
**Source:** US-110
**Priority:** must-have

## User Story

As a C++ project owner, I see the baseline label and a cause when the scan can't read the baseline.

## Functional Requirements
- The remote reader allows the vcpkg commit path form only, and fetches each once.
- A failed read keeps the labels and adds the cause to the note.

## Acceptance Criteria
- [ ] AC-1: Failed read
  - Given a baseline read that fails
  - When the manifest parses
  - Then each port keeps its label, and the note names the cause
- [ ] AC-2: Host rule
  - Given a spec with no hash and a URL outside the commit path form
  - When the reader runs
  - Then it sends no request and gives a reason
- [ ] AC-3: Missing port
  - Given a port that the baseline file does not list
  - When the manifest parses
  - Then the port keeps its label, and the note counts it

## Dependencies
- REQ-113.
