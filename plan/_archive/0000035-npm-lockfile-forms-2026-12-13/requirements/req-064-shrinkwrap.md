---
title: "Requirement: REQ-064 - shrinkwrap"
summary: "The npm adapter reads npm-shrinkwrap.json and yarn.lock names, and both npm lockfiles in a folder scan."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-064 - shrinkwrap

**Feature:** 0000035-npm-lockfile-forms
**Source:** US-060
**Priority:** must-have

## User Story

As a repo owner, I see `npm-shrinkwrap.json` scanned like `package-lock.json`.

## Functional Requirements
- The npm adapter lists `package-lock.json`, `npm-shrinkwrap.json`, and `yarn.lock`.
- The search finds each name in the GitHub tree and in the local walk, with the 0.14.0 rules.
- `npm-shrinkwrap.json` parses with the `package-lock.json` parser.
- A folder with both npm lockfiles scans both.

## Acceptance Criteria
- [ ] AC-1: Names
  - Given the names `npm-shrinkwrap.json` and `yarn.lock`
  - When the scan asks for an adapter
  - Then each gets the npm adapter
- [ ] AC-2: Search
  - Given a folder with `package-lock.json`, `npm-shrinkwrap.json`, and `yarn.lock`
  - When the walk runs
  - Then it lists all three
- [ ] AC-3: Same parse
  - Given a v3 shrinkwrap with the text of a v3 `package-lock.json`
  - When it parses
  - Then the packages match

## Dependencies
- None.
