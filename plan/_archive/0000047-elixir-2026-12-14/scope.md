---
title: "Scope - elixir"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.29.0"
---
# Scope - elixir

**Feature:** 0000047-elixir
**Version:** 0.29.0

## In Scope
- `mix.lock` Hex and git entries in any folder.
- OSV advisories, hash findings, and SBOM entries for Elixir packages.

## Out of Scope
- Direct flags, and a general Elixir term parser.
- An availability target for a local CLI.

## Deferred
- Licence and maintenance checks for Elixir. They block nothing in this row.
