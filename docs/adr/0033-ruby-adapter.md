---
title: "ADR 0033: Ruby adapter"
summary: "How the scanner reads Gemfile.lock, merges platform copies, and sets direct flags."
status: "proposed"
component: "scanner"
version: "0.21.0"
---
# ADR-0033 - Ruby adapter

**Feature:** 0000039-ruby
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T23:45:14Z

## Context

Ruby repos hold `Gemfile.lock`, a text file in indented sections. It lists one spec line per gem version and platform. It does not record Gemfile groups.

## Decision

- A RubyGems adapter with id `gem` reads `Gemfile.lock` with its own line parser.
- Platform copies of one gem version merge into one record. Every platform checksum becomes a hash of it.
- `DEPENDENCIES` names the direct gems. A `PATH` gem gives no record, and its dependencies read direct.
- Every gem reads runtime, as the lockfile holds no group.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| One record per platform copy | Exact, but repeats each advisory per platform | Rejected |
| Read `Gemfile` groups | Accurate, but the `Gemfile` is Ruby code | Rejected |

## Consequences

- Ruby repos get OSV, hash, and SBOM results.
- A dev-only gem weighs as runtime.
