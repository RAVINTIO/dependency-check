---
title: "Scope - ci-hardening"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.78.0"
---
# Scope - ci-hardening

**Feature:** 0000101-ci-hardening
**Version:** 0.78.0

## In Scope
- Env inputs, Dependabot, and a workflow test.

## Out of Scope
- A Node pin in `pack-tests` (ADR-0024).
- CODEOWNERS, as it needs owner handles from the human.
- A `files` allowlist, as the package is private.

## Deferred
- None.
