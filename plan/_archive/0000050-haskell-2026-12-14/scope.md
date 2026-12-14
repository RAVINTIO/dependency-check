---
title: "Scope - haskell"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.32.0"
---
# Scope - haskell

**Feature:** 0000050-haskell
**Version:** 0.32.0

## In Scope
- `cabal.project.freeze` pins and `stack.yaml.lock` Hackage and git packages in any folder.
- OSV advisories, hash findings, and SBOM entries for Haskell packages.

## Out of Scope
- Direct flags, flag settings, and boot packages.
- An availability target for a local CLI.

## Deferred
- Stackage snapshot packages. They block nothing in this row.
