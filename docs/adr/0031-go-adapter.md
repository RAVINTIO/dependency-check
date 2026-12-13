---
title: "ADR 0031: Go adapter"
summary: "How the scanner reads go.mod and go.sum, adds a standard library record, and treats h1 hashes."
status: "accepted"
component: "scanner"
version: "0.19.0"
---
# ADR-0031 - Go adapter

**Feature:** 0000037-go
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T23:32:11Z

## Context

Go repos hold `go.mod` and `go.sum`. From Go 1.17 on, `go.mod` lists every module in the build graph. `go.sum` hashes each module's file tree, not one archive.

## Decision

- A Go adapter with id `go` reads `go.mod` as its lockfile, with `go.sum` as the companion.
- A `// indirect` line reads transitive. Every other `require` line reads direct. No module reads dev.
- `replace` applies. A local folder drops the module.
- The `toolchain` or `go` directive gives a `stdlib` record, so OSV standard library advisories reach the report.
- The `h1:` hash stays as written. `integrity-missing` accepts it, and the SBOM writes no hash for it.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read `go.sum` as the lockfile | It lists modules the build never uses | Rejected |
| Turn `h1:` into an SBOM SHA-256 hash | It would claim an archive hash that no file has | Rejected |
| Run `govulncheck` for reachability | Precise, but needs the Go toolchain | Rejected |

## Consequences

- Go repos get OSV, hash, and SBOM results, plus standard library advisories.
- A pre-1.17 `go.mod` scans its direct modules only.
