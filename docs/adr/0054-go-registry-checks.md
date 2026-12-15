---
title: "ADR 0054: Go registry checks"
summary: "How the licence and maintenance checks serve Go modules from deps.dev, through one release-data interface."
status: "proposed"
component: "scanner"
version: "0.41.0"
---
# ADR-0054 - Go registry checks

**Feature:** 0000056-go-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:05:18Z

## Context

ADR-0031 reads `go.mod` and `go.sum`, and the licence and maintenance checks skip Go modules. ADR-0053 fed PyPI release data to both checks through a client named `pypi`.

## Decision

- A deps.dev version client reads `/v3/systems/{system}/packages/{name}/versions/{version}` with no token, caches it per scan, and caps each body at 2 MB.
- The client returns the same shape as the PyPI client: `found`, `license`, `homepage`, and `yanked`.
- Both checks take an `infos` map of these clients by ecosystem, in place of the `pypi` option. Each client names the reason for a withdrawn version.
- Several deps.dev licences join with `AND`. A GitHub `SOURCE_REPO` link gives the homepage.
- A deprecated version warns with the reason "version deprecated on its registry".
- The term "release-data client" enters the glossary for a client of this shape.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| The Go module proxy | Gives no licence or repo link | Rejected |
| A `go` option beside `pypi` | One option per ecosystem grows each check's signature | Rejected |
| `OR` for several licences | deps.dev lists licences that all apply | Rejected |

## Consequences

- Go modules gain licence and maintenance findings, with one deps.dev read per version per scan.
- Later rows for crates.io, NuGet, and Maven can reuse the client with another system.
