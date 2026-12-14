---
title: "Scope - dart"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.27.0"
---
# Scope - dart

**Feature:** 0000045-dart
**Version:** 0.27.0

## In Scope
- `pubspec.lock` hosted and git packages in any folder.
- OSV advisories, hash findings, and SBOM entries for Dart packages.

## Out of Scope
- SDK and path packages, and a general YAML parser.
- An availability target for a local CLI.

## Deferred
- Licence and maintenance checks for Dart. They block nothing in this row.
