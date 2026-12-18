---
title: "Requirement: REQ-147 - VEX output"
summary: "Write one CycloneDX 1.5 VEX file per scanned repo."
status: "active"
version: "0.65.0"
---
# Requirement: REQ-147 - VEX output

**Feature:** 0000085-vex-output
**Source:** US-143
**Priority:** must-have

## User Story

As a security reviewer, I load the scan's VEX file into my VEX reader and see each advisory with a state.

## Functional Requirements
- Each scanned repo gets one CycloneDX 1.5 VEX file.
- Each advisory id becomes one vulnerability with a state, a rating, and its affected packages.
- `--no-vex` skips the files.

## Acceptance Criteria
- [ ] AC-1: Vulnerabilities
  - Given a scanned repo where one advisory hits two packages
  - When the scan writes its files
  - Then the VEX file holds one vulnerability with two `affects` refs
- [ ] AC-2: States and responses
  - Given a KEV advisory, a malicious advisory, and a plain advisory with a fixed version
  - When the VEX file builds
  - Then the first two get state `exploitable` and the third gets `in_triage`
  - And the third gets response `update` with its upgrade advice
- [ ] AC-3: Opt out and failure
  - Given `--no-vex`, or a VEX write that fails
  - When the scan ends
  - Then no VEX file exists
  - And a failed write exits with the usage code

## Dependencies
- None.
