---
title: "Scope - java-registry-checks"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.46.0"
---
# Scope - java-registry-checks

**Feature:** 0000061-java-registry-checks
**Version:** 0.46.0

## In Scope
- Java licence and maintenance checks.
- SHA-256 hashes from `gradle/verification-metadata.xml`.

## Out of Scope
- PGP signatures in `verification-metadata.xml`.
- Java reputation and registry identity checks.
- An availability target for a local CLI.

## Deferred
- None.
