---
title: "Requirement: REQ-182 - Behaviour analyser core"
summary: "A bounded JavaScript tokenizer and folder that resolves constants, joins, and decodes without running code."
status: "active"
version: "0.91.0"
---
# Requirement: REQ-182 - Behaviour analyser core

**Feature:** 0000119-js-analyser-core
**Source:** US-178
**Priority:** must-have

## User Story

As a rule author, I can ask what string an expression in package code yields, without running the code.

## Functional Requirements
- `tokenize(text)` returns strings, templates, names, numbers, and punctuation, and skips comments.
- `constants(tokens)` maps each foldable `const`, `let`, or `var` name to its string.
- `foldAt(tokens, i, names)` folds the expression at token `i`.
- `callArguments(tokens, i)` returns the token index of each argument of the call that opens at token `i`.

## Acceptance Criteria
- [ ] AC-1: `foldAt` folds literals, joins, templates, known names, and the listed decodes, and returns no value for anything else.
  - Given the cases in the design rules
  - When the tests run
  - Then each outcome matches the rules table
- [ ] AC-2: Each cap stops the work, and a 5 MB file folds in under 1 second.
  - Given the benchmark corpus or the live data
  - When the measurement runs
  - Then the scores meet the floors

## Dependencies
- None.
