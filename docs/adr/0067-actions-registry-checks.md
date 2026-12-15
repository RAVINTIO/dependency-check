---
title: "ADR 0067: Actions registry checks"
summary: "How GitHub Actions take licence and maintenance data from deps.dev."
status: "proposed"
component: "scanner"
version: "0.53.0"
---
# ADR-0067 - Actions registry checks

**Feature:** 0000073-actions-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T23:06:50Z

## Context

GitHub Actions have no registry, so the licence and maintenance checks skipped them. Each action record names its GitHub repo. ADR-0060 reads the deps.dev project record of a GitHub repo for Swift pins.

## Decision

- A new release-data client reads the deps.dev project record of each action repo.
- It shares the deps.dev project client, so the licence and maintenance checks read each repo once.
- `actions` joins the licence ecosystems.
- The glossary gains the term "action repo".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read the GitHub API | Needs a token for large scans | Rejected |
| Reuse the Swift client | Swift names carry a `github.com/` prefix | Rejected |

## Consequences

- Action licences come from the default branch, not the pinned version.
- An action repo with no deps.dev record gets no finding.
