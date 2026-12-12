---
title: "ADR 0001: Roadmap split for the dependency-check north star"
summary: "The north star splits into twelve features. A walking skeleton ships discovery, npm lockfile parsing, scoring, and audit output first. Each later feature adds one check group to the same pipeline."
status: "accepted"
component: "-"
version: "0.1.0"
---
# ADR-0001 - Roadmap split for the dependency-check north star

**Feature:** roadmap
**Decided by:** agent
**Date:** 2026-12-12T02:22:31Z

## Context

The north star asks for a scanner that finds every GitHub repo across the human's organisations. It scores each dependency in seven check areas and decides allow, warn, or block. Each decision must be auditable, and the scanner scores each version on its own.

## Decision

- Feature 1 is a walking skeleton. It covers repo discovery, npm lockfile parsing, a pluggable check interface, the risk score, the decision, and the audit record.
- Features 2 to 12 each add one check group as a plug-in to that pipeline.
- npm is the first ecosystem, because the north star names npm provenance and install scripts.
- Checks that need the most data or analysis come last. These are behaviour diffs, reachability, and policy.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature per north-star area (seven rows) | Mirrors the goal headings | Areas 1 and 2 are each too large for one slice | Slices would not ship one visible outcome each |
| Build all checks first, then discovery and output | Checks are testable alone | Nothing runs end to end until late | Breaks the walking-skeleton rule |
| Multi-ecosystem from feature 1 | Wider coverage early | Doubles parser work before any check exists | Later features can add ecosystems |

## Consequences

**Positive:**
- Each feature ships a runnable scanner with one more check group.

**Negative:**
- The scanner scores only npm repos until a feature adds other ecosystems.

**Risks:**
- The session network allows `api.github.com` and `registry.npmjs.org`. OSV, deps.dev, EPSS, and Scorecard hosts may need an allowlist change. Tests use recorded fixtures so that CI does not depend on them.
