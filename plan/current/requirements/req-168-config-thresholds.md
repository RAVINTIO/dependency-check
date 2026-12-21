---
title: "Requirement: REQ-168 - Config and thresholds"
summary: "A config file runs many modules, and a score below the break threshold fails the run."
status: "active"
version: "0.81.0"
---
# Requirement: REQ-168 - Config and thresholds

**Feature:** 0000105-mutation-reports-config
**Source:** US-163
**Priority:** must-have

## User Story

As a maintainer, one config file runs every module I choose, and a low score fails the run.

## Functional Requirements
- `--config <file>` reads a JSON config. Without it, the CLI keeps its single-module form.

## Acceptance Criteria
- [ ] AC-1: Config
  - Given a config with `mutate` paths or globs and run options
  - When the runner loads it
  - Then it expands the globs under `src/` and applies each option
- [ ] AC-2: Bad config
  - Given an unknown key, a wrong type, or a path outside `src/`
  - When the runner loads it
  - Then it prints the problem and exits 2
- [ ] AC-3: Thresholds
  - Given `thresholds.break`
  - When the total score falls below it
  - Then the runner writes its reports and exits 1

## Dependencies
- None.
