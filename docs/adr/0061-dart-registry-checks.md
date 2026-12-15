---
title: "ADR 0061: Dart registry checks"
summary: "How the licence and maintenance checks serve hosted Dart packages from the pub.dev API."
status: "accepted"
component: "scanner"
version: "0.48.0"
---
# ADR-0061 - Dart registry checks

**Feature:** 0000064-dart-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:39:08Z

## Context

ADR-0039 reads `pubspec.lock`. The licence and maintenance checks skip Dart packages. deps.dev holds no Pub system. pub.dev serves package and score data with no token.

## Decision

- `releaseInfoClients` gains a pub.dev client for the `pub` ecosystem.
- The client reads `/api/packages/{name}` and `/api/packages/{name}/score` once per name per scan.
- The licence comes from the `license:` score tags, apart from `fsf-libre`, `osi-approved`, and `unknown`, joined by `AND`.
- A discontinued package or a retracted version counts as yanked.
- A GitHub `repository` or `homepage` in the version pubspec feeds the Scorecard checks.
- A git package or a 404 gives no finding. A failed read of either endpoint fails the whole lookup.
- `LICENCE_ECOSYSTEMS` gains Pub. The term "licence tag" enters the glossary.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read the `LICENSE` file of each archive | Needs an archive download and licence text matching | Rejected |
| Skip the score read and give no licence | Leaves the licence check without data | Rejected |
| Read the hosted URL from `pubspec.lock` | Changes the record shape of ADR-0039 | Rejected |

## Consequences

- Hosted Dart packages gain licence and maintenance findings, with two pub.dev reads per name per scan.
- The licence tags describe the latest version, so they can differ from the locked version.
