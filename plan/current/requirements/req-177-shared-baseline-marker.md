---
title: "Requirement: REQ-177 - Shared baseline RED marker"
summary: "One RED marker for parallel subagent units that share a baseline run."
status: "active"
version: "0.86.0"
---
# Requirement: REQ-177 - Shared baseline RED marker

**Feature:** 0000112-shared-baseline-red-marker
**Source:** US-173
**Priority:** must-have

## User Story

As the agent, I log one RED marker for parallel subagent units that share a baseline run, and the check accepts it.

## Functional Requirements
- `build-log-mark.mjs RED U1,U2 --shared` writes `- RED: U1, U2 (shared baseline, {time})`. It refuses fewer than 2 units.
- `build-log-check.mjs` counts the shared line as a RED for each unit, and as one entry for check 11.
- Each shared unit needs a `subagent` Done line, and all sit in one Batch of the concurrency plan.

## Acceptance Criteria
- [ ] AC-1: Accept
  - Given a shared line for subagent units in one batch
  - When the check runs
  - Then it reports no finding for the line
- [ ] AC-2: Refuse
  - Given a shared line with an inline unit, units from two batches, or 3 separate RED lines with one time
  - When the check runs
  - Then it names each case in a finding

## Dependencies
- None.
