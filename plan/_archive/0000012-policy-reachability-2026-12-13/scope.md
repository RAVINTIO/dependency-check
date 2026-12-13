---
title: "Scope - policy-reachability"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.13.0"
---
# Scope - policy-reachability

**Feature:** 0000012-policy-reachability
**Version:** 0.13.0

## In Scope
- An import reader for JavaScript and TypeScript source, from a local folder or the GitHub archive.
- `importScan` on each scanned repo entry.
- The `unused-dependency` check on direct runtime dependencies.
- Half weight for an advisory warn on a dev-only package.
- The `--allow-package` and `--no-imports` flags.

## Out of Scope
- Function-level reachability. OSV npm records carry no function data.
- Imports in other languages, and plugin names in config files.
- State between scans.
- An availability target for a local CLI.

## Deferred
- None.
