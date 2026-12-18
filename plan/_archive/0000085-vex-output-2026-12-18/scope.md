---
title: "Scope - vex-output"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.65.0"
---
# Scope - vex-output

**Feature:** 0000085-vex-output
**Version:** 0.65.0

## In Scope
- One CycloneDX 1.5 VEX file per scanned repo.
- One vulnerability per advisory id, with a state, a rating, and a response.
- The `--no-vex` flag.

## Out of Scope
- `not_affected` states, as the scanner reads no call paths.
- CSAF and OpenVEX formats.
- An availability target for a local CLI.

## Deferred
- None.
