---
title: "Scope - vcpkg-baseline-resolution"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.37.0"
---
# Scope - vcpkg-baseline-resolution

**Feature:** 0000070-vcpkg-baseline-resolution
**Version:** 0.37.0

## In Scope
- Built-in registry baselines for ports with no override or minimum.

## Out of Scope
- Other registries, and transitive ports.
- An availability target for a local CLI.

## Deferred
- None.
