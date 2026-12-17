---
title: "ADR 0077: PyPI weekly downloads"
summary: "How PyPI reputation reads pypistats.org downloads, and why NuGet, RubyGems, and pub close with a reason."
status: "accepted"
component: "scanner"
version: "0.62.0"
---
# ADR-0077 - PyPI weekly downloads

**Feature:** 0000082-weekly-download-sources
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-17T01:46:32Z

## Context

ADR-0073 gave PyPI and Maven a reputation check from deps.dev, which serves no downloads. Goal item 3 of the north star asks for weekly downloads for PyPI, NuGet, RubyGems, and pub. The human allowed `pypistats.org` and `azuresearch-usnc.nuget.org` for this row.

## Decision

- The PyPI stats client reads `https://pypistats.org/api/packages/{name}/recent` for a package first published in the last 365 days.
- `last_week` becomes `weekly`, and `last_month` becomes `monthly`. The spike and unused rules then apply to PyPI, as they do to npm.
- A failed or missing read leaves both counts null, so the no-dependents rule still applies. The failure gives no finding of its own.
- NuGet closes with a reason: the search service serves all-time counts only.
- RubyGems closes with a reason: it serves all-time counts only.
- pub closes with a reason: pub.dev serves a 30-day count only, and each download rule needs a 7-day count.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read pypistats for every PyPI package | Old packages take no reputation rule, and pypistats allows 60 calls a minute | Rejected |
| Give a failed pypistats read an `info` finding | The deps.dev read already reports reachability, and a second finding repeats it | Rejected |
| Compare all-time NuGet counts between two scans | The scanner keeps no state between runs | Rejected |
| Use the pub 30-day count alone in the unused rule | The rule's 10,000-weekly limit has no tested monthly match | Rejected |

## Consequences

- PyPI reputation gains the spike and unused rules.
- A young PyPI package with downloads no longer takes the no-dependents warn.
- NuGet, RubyGems, and pub stay without download rules until a source serves a 7-day count.
