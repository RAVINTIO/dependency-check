---
title: "Scope - maintenance-health"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.8.0"
---
# Scope - maintenance-health

**Feature:** 0000007-maintenance-health
**Version:** 0.8.0

## In Scope
- A deps.dev client that reads each GitHub source repo's Scorecard once per run.
- The deprecation mark and the maintainer count in the registry slim cache.
- Rules for deprecation, archived repos, idle repos without a recent release, a lone maintainer, and a low Scorecard.

## Out of Scope
- Issue and pull request response times, as deps.dev does not serve them.
- Source hosts other than GitHub.
- Scorecard checks other than the overall score and `Maintained`.
- An availability target for a local CLI.

## Deferred
- None.
