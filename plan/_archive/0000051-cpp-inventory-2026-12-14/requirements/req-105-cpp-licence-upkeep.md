---
title: "Requirement: REQ-105 - C++ licence and upkeep"
summary: "Licence and maintenance checks serve C++ packages through recipe and port metadata."
status: "active"
version: "0.33.0"
---
# Requirement: REQ-105 - C++ licence and upkeep

**Feature:** 0000051-cpp-inventory
**Source:** US-101
**Priority:** must-have

## User Story

As a repo owner, I see licence and maintenance findings for C++ packages.

## Functional Requirements
- A port client reads the licence and homepage of a ConanCenter recipe or a vcpkg port, with no credentials.
- The licence check judges that licence. A failed lookup judges no licence.
- The maintenance check reads the deps.dev Scorecard of a GitHub homepage.

## Acceptance Criteria
- [ ] AC-1: Port metadata
  - Given a ConanCenter recipe and a vcpkg port manifest
  - When the client reads them
  - Then it returns each licence and homepage, and refuses an unsafe name with no request
- [ ] AC-2: Licence findings
  - Given C++ records whose ports declare MIT, LGPL, and nothing
  - When the licence check runs
  - Then it gives no finding, a review finding, and a no-licence finding
- [ ] AC-3: Maintenance findings
  - Given a C++ record whose GitHub homepage repo has the archived Scorecard state
  - When the maintenance check runs
  - Then it gives the archived finding

## Dependencies
- REQ-104.
