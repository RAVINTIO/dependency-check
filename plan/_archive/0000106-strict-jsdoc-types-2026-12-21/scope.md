---
title: "Scope - strict-jsdoc-types"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.82.0"
---
# Scope - strict-jsdoc-types

**Feature:** 0000106-strict-jsdoc-types
**Version:** 0.82.0

## In Scope
- Strict `checkJs` over `src/` outside tests, a pinned CI type check, and the type fixes it needs.

## Out of Scope
- Test files, and any `package.json` dependency.

## Deferred
- Strict checks on test files.
