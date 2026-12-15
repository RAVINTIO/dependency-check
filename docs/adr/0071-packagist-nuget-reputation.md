---
title: "ADR 0071: PHP and .NET reputation"
summary: "How Composer and NuGet packages take registry identity checks, and Packagist packages take reputation checks."
status: "proposed"
component: "scanner"
version: "0.57.0"
---
# ADR-0071 - PHP and .NET reputation

**Feature:** 0000077-packagist-nuget-reputation
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T23:28:04Z

## Context

ADR-0070 added registry-data clients for crates and gems. Packagist publishes dist URLs and daily downloads. NuGet publishes package hashes but no download time series.

## Decision

- A Packagist client compares the `composer.lock` dist URL with the Packagist `p2` dist URL, and blocks at 80 points on a difference.
- Only an entry whose `notification-url` names packagist.org counts as a Packagist entry.
- A NuGet client compares `contentHash` with the catalog `packageHash`, and blocks at 100 points on a difference.
- The reputation check applies the npm rules to young Packagist packages.
- NuGet gets no reputation check.
- The glossary gains the term "registry dist url".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Compare Packagist `shasum` | Packagist leaves `shasum` empty for most packages | Rejected |
| Use NuGet total downloads | No rule can judge a total without its time span | Rejected |
| Treat every Composer entry as Packagist | Blocks private forks that share a public name | Rejected |

## Consequences

- A forged Composer dist URL or NuGet hash blocks.
- A private Composer repo entry gets an `info` finding.
