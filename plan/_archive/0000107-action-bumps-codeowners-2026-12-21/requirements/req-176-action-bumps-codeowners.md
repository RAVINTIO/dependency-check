---
title: "Requirement: REQ-176 - Action bumps and CODEOWNERS"
summary: "Pin the v7 checkout and setup-node actions, and assign every path to the code owner."
status: "active"
version: "0.85.0"
---
# Requirement: REQ-176 - Action bumps and CODEOWNERS

**Feature:** 0000107-action-bumps-codeowners
**Source:** US-171, US-172
**Priority:** must-have

## User Story

As a maintainer, CI runs on current pinned actions, and GitHub asks the code owner to review every PR.

## Functional Requirements
- Pin `actions/checkout` to `3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`.
- Pin `actions/setup-node` to `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0`.
- Add `.github/CODEOWNERS` with `* @martinjmayer`.

## Acceptance Criteria
- [ ] AC-1: Pins
  - Given the workflows
  - When a pack test reads every `uses` line
  - Then each checkout and setup-node step names the v7 SHA
- [ ] AC-2: Owner
  - Given `.github/CODEOWNERS`
  - When a pack test reads it
  - Then it assigns `*` to `@martinjmayer`

## Dependencies
- None.
