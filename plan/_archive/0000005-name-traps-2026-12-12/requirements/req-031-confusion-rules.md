---
title: "Requirement: REQ-031 - confusion rules"
summary: "Warn on a private-host entry whose name the public registry holds with other content."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-031 - confusion rules

**Feature:** 0000005-name-traps
**Source:** US-031
**Priority:** must-have

## User Story

As a repo owner, I see a warn for a private name with a public twin, so that I fix my registry setting.

## Functional Requirements
- The rule covers entries that the registry identity check skips as another host.
- The rule looks up the name through the shared registry client.
- A public twin that lists the version with a matching hash is a mirror and gives no finding.
- A public twin without that version, or with another hash, gives a `warn` finding worth 40 points.
- A name the public registry lacks gives a 0-point info finding that advises a scope or a placeholder.
- A lookup failure gives a 0-point info finding.
- With public lookup off, the rule sends no request and gives no finding.

## Acceptance Criteria
- [ ] AC-1: Public twin
  - Given `internal-utils` on a private host and a public twin with other versions
  - When the check runs
  - Then it gets a `warn` finding worth 40 points
- [ ] AC-2: Mirror
  - Given `lodash` 4.17.21 on a mirror host with the public hash
  - When the check runs
  - Then it gets no confusion finding
- [ ] AC-3: Lookup off
  - Given public lookup off
  - When the check runs on a private-host entry
  - Then the client gets no call and the entry gets no confusion finding

## Dependencies
- REQ-025.
