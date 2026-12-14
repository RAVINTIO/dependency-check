---
title: "Scope - dotnet"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.23.0"
---
# Scope - dotnet

**Feature:** 0000041-dotnet
**Version:** 0.23.0

## In Scope
- `packages.lock.json` versions 1 and 2, across every target framework.
- OSV advisories, hash findings, and SBOM entries for .NET packages.

## Out of Scope
- `Project` entries, `.csproj` files with no lockfile, and deprecated package detection.
- An availability target for a local CLI.

## Deferred
- Licence, maintenance, and deprecated checks for .NET. They block nothing in this row.
