---
title: "Scope - java-gradle"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.24.0"
---
# Scope - java-gradle

**Feature:** 0000042-java-gradle
**Version:** 0.24.0

## In Scope
- `gradle.lockfile` in any folder.
- OSV advisories, hash findings, and SBOM entries for Java packages.

## Out of Scope
- Direct flags, buildscript and settings lockfiles, and verification metadata hashes.
- An availability target for a local CLI.

## Deferred
- Licence and maintenance checks for Java. They block nothing in this row.
