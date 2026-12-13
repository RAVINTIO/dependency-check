---
title: "Requirement: REQ-082 - Composer lockfiles"
summary: "composer.lock parses into package records with direct and dev flags."
status: "active"
version: "0.22.0"
---
# Requirement: REQ-082 - Composer lockfiles

**Feature:** 0000040-php
**Source:** US-078
**Priority:** must-have

## User Story

As a repo owner, I see each `composer.lock` package scanned, with direct and dev flags.

## Functional Requirements
- Each entry in `packages` gives one runtime record. Each entry in `packages-dev` gives one dev record.
- Names in `composer.json` `require` and `require-dev` read direct.
- A `license` list becomes one SPDX expression joined with ` OR `.

## Acceptance Criteria
- [ ] AC-1: Records
  - Given `packages` and `packages-dev` lists
  - When it parses
  - Then each entry gives one record, and `packages-dev` entries read dev
- [ ] AC-2: Flags and licences
  - Given a `composer.json` with `require` and `require-dev`
  - When it parses
  - Then the named packages read direct, and each record holds its licence
- [ ] AC-3: Refusal
  - Given text that is not JSON
  - When it parses
  - Then a lockfile error quotes no input text

## Dependencies
- None.
