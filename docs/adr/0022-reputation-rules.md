---
title: "ADR 0022: Reputation rules"
summary: "How the scanner weighs the downloads and dependents of each young package against its age."
status: "accepted"
component: "scanner"
version: "0.11.0"
---
# ADR-0022 - Reputation rules

**Feature:** 0000010-reputation
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T03:20:05Z

## Context

Bots can inflate the downloads of a hostile package so that it looks popular. Real popularity brings dependents, and fake popularity seldom does. A download spike on a young package is another sign. The npm downloads API serves daily counts, but this session's network refuses `api.npmjs.org`. The registry search endpoint serves weekly and monthly downloads and a dependents count.

## Decision

- The check reads one exact name from `GET /-/v1/search?text={name}&size=5` on the registry.
- Only packages created in the last 365 days get a call.
- A package 30 to 365 days old with 1,000 or more monthly downloads spikes when its weekly count exceeds half the monthly count. A spike adds 10 points.
- A package with 10,000 or more weekly downloads and 0 dependents adds 10 points. A CLI with a `bin`, or a platform binary with an `os` or `cpu` list, skips this rule.
- A name over 64 characters gets no call, as the search refuses it.
- A failed search gives an info finding. A 429, a 5xx answer, or a network failure stops later calls in the run.
- The check covers only the entries that the registry identity check covers.
- A `--no-reputation` flag stops the calls.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| The npm downloads API | Daily series, sharper spikes | A second host, unreachable from this session | The search endpoint gives both signs on the registry host |
| deps.dev dependents | Per-version counts | No downloads, so a second call per name | One search call covers both signs |
| Check every package at any age | Wider cover | 1 call per name on large scans | Maintenance health covers old packages |
| Warn on either sign alone | Stronger signal | Real launches spike | Each sign adds weight only |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the npm search client, the `reputation` check, and the flag |

## Consequences

**Positive:**
- A young package with bot downloads and no dependents warns.

**Negative:**
- A scan sends 1 search call per young package name, unless the flag stops it.

**Risks:**
- A real launch can spike (R-067).
- Cloudflare limits the search rate, and a ban stops later calls in the run (R-068).
- The search fields can change (A-018).

## Related ADRs

- ADR-0016 - private names stay off the public registry
- ADR-0019 - weak signs never warn alone
- ADR-0020 - the 365-day window
