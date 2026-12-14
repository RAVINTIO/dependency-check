---
title: "Scope - java-maven"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.25.0"
---
# Scope - java-maven

**Feature:** 0000043-java-maven
**Version:** 0.25.0

## In Scope
- Local `pom.xml` projects, resolved with `--maven`.
- A skip with a reason for every root `pom.xml` the scan does not resolve.

## Out of Scope
- Running Maven without the person's request, and an availability target for a local CLI.
- An availability target for a local CLI.

## Deferred
- GitHub-mode resolution through a clone. They block nothing in this row.
