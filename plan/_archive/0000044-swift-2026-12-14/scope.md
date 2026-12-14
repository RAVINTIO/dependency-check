---
title: "Scope - swift"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.26.0"
---
# Scope - swift

**Feature:** 0000044-swift
**Version:** 0.26.0

## In Scope
- `Package.resolved` versions 1 to 3 in any folder.
- OSV advisories, hash findings, and SBOM entries for Swift packages.

## Out of Scope
- Direct flags, and local or file system pins.
- An availability target for a local CLI.

## Deferred
- Licence and maintenance checks for Swift. They block nothing in this row.
