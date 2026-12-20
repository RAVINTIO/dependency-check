---
title: "Requirement: REQ-163 - CI hardening"
summary: "Workflow inputs through env, Dependabot for actions, and a test that guards both."
status: "active"
version: "0.78.0"
---
# Requirement: REQ-163 - CI hardening

**Feature:** 0000101-ci-hardening
**Source:** US-158
**Priority:** must-have

## User Story

As a maintainer, I trust that no workflow input reaches a shell as code, and that pinned actions stay current.

## Functional Requirements
- Workflow steps read inputs from `env`, and Dependabot proposes action updates.

## Acceptance Criteria
- [ ] AC-1: Env inputs
  - Given each workflow under `.github/workflows/`
  - When a `run:` script needs an input
  - Then it reads the input from `env`, never from a `${ }` expression
- [ ] AC-2: Dependabot
  - Given `.github/dependabot.yml`
  - When Dependabot reads it
  - Then it checks `github-actions` updates each week
- [ ] AC-3: Guard test
  - Given a `run:` script with a `${ }` expression, or no Dependabot file
  - When the workflow test runs
  - Then it fails

## Dependencies
- None.
