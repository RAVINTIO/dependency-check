---
title: "Scope - sarif-output"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.64.0"
---
# Scope - sarif-output

**Feature:** 0000084-sarif-output
**Version:** 0.64.0

## In Scope
- One SARIF 2.1.0 file per scanned repo.
- One rule per check id, and one result per warn or block finding.
- The `--no-sarif` flag.

## Out of Scope
- Uploading the file, which the owner's CI does.
- `security-severity` scores, as findings carry points, not CVSS scores.
- An availability target for a local CLI.

## Deferred
- None.
