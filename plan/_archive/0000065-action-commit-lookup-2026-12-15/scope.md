---
title: "Scope - action-commit-lookup"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.38.0"
---
# Scope - action-commit-lookup

**Feature:** 0000065-action-commit-lookup
**Version:** 0.38.0

## In Scope
- Commit pins in workflow `uses:` lines, on github.com.

## Out of Scope
- Branch and tag pins, and composite actions.
- A mismatch finding with its own check id.
- An availability target for a local CLI.

## Deferred
- None.
