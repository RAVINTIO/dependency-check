---
title: "Requirement: REQ-068 - yaml subset"
summary: "A zero-dependency YAML subset reader returns plain data for lockfiles, and refuses any form outside the subset by line."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-068 - yaml subset

**Feature:** 0000052-pnpm-yarn-berry
**Source:** US-064
**Priority:** must-have

## User Story

As a repo owner, I see a lockfile with YAML the reader can't handle reported unread with a line number.

## Functional Requirements
- The reader returns one value per YAML document. A `---` line starts a document.
- It reads block maps, block lists of scalars or maps, one-line flow maps and flow lists, plain scalars, and single- and double-quoted scalars.
- Every scalar stays a string. An empty value with no nested block reads as an empty string.
- Maps have no prototype, so a `__proto__` key stays a plain key.
- It skips comment lines and blank lines.
- It refuses each of these forms and names the line:
  - an anchor, an alias, or a tag
  - a block scalar or a `?` key
  - a tab in the indent
  - an unclosed flow node, or flow nesting over 32
  - a duplicate key
- A line that fits no rule fails and names its line number.

## Acceptance Criteria
- [ ] AC-1: Forms
  - Given text with block maps, a block list, a flow map holding a flow list, and quoted keys
  - When it reads
  - Then it returns the same data as plain objects, arrays, and strings
- [ ] AC-2: Documents
  - Given two documents split by `---`
  - When it reads
  - Then it returns two values in order
- [ ] AC-3: Refusals
  - Given an anchor on line 3
  - When it reads
  - Then it fails with `YAML line 3: anchor is not supported`

## Dependencies
- None.
