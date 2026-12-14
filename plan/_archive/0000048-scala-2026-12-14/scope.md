---
title: "Scope - scala"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.30.0"
---
# Scope - scala

**Feature:** 0000048-scala
**Version:** 0.30.0

## In Scope
- `build.sbt.lock` version 1 in any folder.
- OSV advisories, hash findings, and SBOM entries for Scala packages.

## Out of Scope
- Direct flags.
- An availability target for a local CLI.

## Deferred
- An sbt resolver for repos without the plugin. It blocks reports for those repos.
