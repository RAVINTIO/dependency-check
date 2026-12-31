---
title: "Requirement: REQ-188 - Campaign fingerprints"
summary: "The scanner blocks a young npm package whose code matches a known campaign shape."
status: "active"
version: "0.97.0"
---
# Requirement: REQ-188 - Campaign fingerprints

**Feature:** 0000125-campaign-fingerprints
**Source:** US-184
**Priority:** must-have

## User Story

As a maintainer, I see a block when a young npm package copies known campaign code, so a new copy fails on day 0.

## Functional Requirements
- `codeShape(text)` returns the sha256 of the token sequence, with each string, template, and number token masked. Under 30 tokens it returns null.
- `campaigns.json` lists each seeded shape with its campaign name and source sample.
- `summariseTar` returns `campaignFiles`, the code files whose shape is in the seed list.
- The identity check reads the tarball of an npm version whose package is under 30 days old. A match blocks at 100 points.
- `tools/campaign-shape.mjs` prints the shape of each file it gets.
- The corpus gains a campaign copy and a benign file, scored as the `campaign` rule.

## Acceptance Criteria
- [ ] AC-1: Hash the shape
  - Given two files that differ only in literals, comments, and white space
  - When `codeShape` reads them
  - Then both give one sha256
  - But a file under 30 tokens gives null
- [ ] AC-2: Block a young copy
  - Given an npm version under 30 days old whose tarball holds a seeded shape
  - When the identity check reads it
  - Then it blocks at 100 points, an older package reads no tarball, and a failed read gives an info finding
- [ ] AC-3: Score the rule
  - Given the benchmark corpus and a live sibling of `stonebrook-amber`
  - When the benchmark runs and the tool prints the sibling's shape
  - Then `campaign` meets precision 1 and recall 1, and the sibling's shape is in the seed list

## Dependencies
- None.
