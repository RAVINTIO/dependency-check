---
title: "Scope - maven-central-checksums"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.60.0"
---
# Scope - maven-central-checksums

**Feature:** 0000080-maven-central-checksums
**Version:** 0.60.0

## In Scope
- A SHA-1 hash of each cached jar beside its SHA-256 hash.
- A Maven Central client for the registry-identity check.
- The identity check for Maven records with a hash.

## Out of Scope
- Fetching jars that no build cached, as ADR-0065 rejected a second resolver goal.
- Checksum files for packagings other than `.jar`.
- An availability target for a local CLI.

## Deferred
- None.
