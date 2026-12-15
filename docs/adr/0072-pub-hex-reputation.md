---
title: "ADR 0072: Dart and Elixir reputation"
summary: "How pub and Hex packages take registry identity checks, and Hex packages take reputation checks."
status: "proposed"
component: "scanner"
version: "0.58.0"
---
# ADR-0072 - Dart and Elixir reputation

**Feature:** 0000078-pub-hex-reputation
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T23:33:15Z

## Context

ADR-0070 added registry-data clients. pub.dev publishes archive hashes and a 30-day download count. hex.pm publishes release hashes, weekly downloads, and a dependents search.

## Decision

- A pub client compares the `pubspec.lock` hash with the pub.dev `archive_sha256`, and blocks at 100 points on a difference.
- A Hex client compares the `mix.lock` outer hash with the release `checksum`, and blocks at 100 points on a difference.
- Both clients cover only records with no `resolved` value.
- The reputation check applies the unused rule to young Hex packages.
- pub gets no reputation check.
- The glossary gains the term "release checksum".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Treat the Hex 90-day count as a monthly count | The spike rule would judge a different span than npm | Rejected |
| Use the pub 30-day count alone | No rule judges a monthly count without a weekly count | Rejected |
| Page through every Hex dependent | The rule needs only a zero test, so one page suffices | Rejected |

## Consequences

- A forged pub or Hex hash blocks.
- A young Hex package with heavy use and no dependents warns.
