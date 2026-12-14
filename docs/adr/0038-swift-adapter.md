---
title: "ADR 0038: Swift adapter"
summary: "How the scanner reads Package.resolved and names each Swift package by its repo URL."
status: "accepted"
component: "scanner"
version: "0.26.0"
---
# ADR-0038 - Swift adapter

**Feature:** 0000044-swift
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T00:19:51Z

## Context

Swift apps commit `Package.resolved`, a JSON file of pins. Each pin names a repo URL, a commit, and a version when tagged. OSV names Swift packages by URL in the `SwiftURL` ecosystem and matches names with case.

## Decision

- A SwiftURL adapter with id `swift` reads `Package.resolved` versions 1 to 3 with `JSON.parse`.
- Each remote pin gives one record, named by its URL host and path in lowercase, with no scheme or `.git`.
- A branch pin takes its revision as the version. Local and file system pins give no record.
- Each record resolves to `git+url#revision`, and no record reads direct.
- The fix check matches SwiftURL names without case.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Name packages by pin identity | Short, but OSV does not know identities | Rejected |
| Keep the URL case | Exact, but OSV misses mixed-case names | Rejected |

## Consequences

- Swift apps get OSV, hash, and SBOM results.
- A Swift library that commits no `Package.resolved` gets no report.
