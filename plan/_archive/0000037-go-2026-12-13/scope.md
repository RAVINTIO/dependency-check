---
title: "Scope - go"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.19.0"
---
# Scope - go

**Feature:** 0000037-go
**Version:** 0.19.0

## In Scope
- `go.mod` and the `go.sum` beside it.
- A `stdlib` record from the `toolchain` or `go` directive.
- OSV advisories, hash findings, and SBOM entries for Go modules.

## Out of Scope
- `go.work`, `vendor/modules.txt`, and `govulncheck` reachability.
- An availability target for a local CLI.

## Deferred
- Licence and maintenance checks for Go. They block nothing in this row.
