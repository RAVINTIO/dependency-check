---
title: "ADR 0025: Roadmap split for the ecosystem expansion"
summary: "The ecosystem expansion splits into 18 features. A shared adapter layer ships first, then one adapter per ecosystem in the north-star order. C++ ships as an inventory with a not-assessed vulnerability mark."
status: "accepted"
component: "-"
version: "0.13.0"
---
# ADR-0025 - Roadmap split for the ecosystem expansion

**Feature:** roadmap
**Decided by:** agent
**Date:** 2026-12-13T13:47:23Z

## Context

The human extended the north star from npm to every major package ecosystem. The scanner reads only `package-lock.json` at the repo root today. The lockfile parser, version rules, registry clients, and OSV queries all assume npm. The finding model, scoring, decisions, reports, SBOM writer, and repo discovery carry no npm assumption.

Live OSV queries on 2026-12-13 returned advisories for SwiftURL, RubyGems, Packagist, Pub, Hex, CRAN, Hackage, and GitHub Actions. OSV returned 0 advisories for `openssl` under ConanCenter, so C++ has no usable advisory source.

## Decision

- Feature 0000034 ships the adapter interface and lockfile discovery in any folder. It also closes backlog items 0000031 and 0000032.
- Feature 0000035 completes npm. It closes backlog items 0000013 and 0000030.
- Features 0000036 to 0000050 add one ecosystem each, in the north-star order. Each adapter supplies a lockfile reader, a version comparator, a registry client, and an OSV ecosystem name.
- Each ecosystem feature extends the language-specific checks to its language where practical, and records any check it leaves out.
- Java ships as two rows. Gradle reads a lockfile. Maven needs the Maven resolver, which the north star requires.
- C++ ships last, as an inventory. Conan and vcpkg manifests feed the SBOM, licence, and maintenance checks. Each package carries a not-assessed vulnerability mark, so no C++ package reads as a clean allow.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One row per tier, such as Python, Go, and Rust together | Fewer PRs | Each PR spans three registries and parsers | Breaks the one-visible-outcome slice rule |
| Ecosystem-neutral checks first across all ecosystems, registry checks later | Wide coverage early | Each adapter gets visited twice | Doubles the review cost for each adapter |
| C++ vulnerability check through NVD CPE matching | Some advisory signal | CPE names map poorly to Conan and vcpkg ports, and the session network refuses NVD | False matches and false clears both mislead |
| Drop C++ | No weak coverage | No SBOM or licence view of C++ code | The inventory still has value when the report marks the gap |

## Consequences

**Positive:**
- Each feature ships a runnable scan of one more ecosystem.
- The adapter layer keeps every check free of ecosystem branches.

**Negative:**
- The roadmap holds 18 rows, so the expansion takes 18 PRs.
- Ecosystems with thin registry data, such as Swift, run fewer checks than npm.
