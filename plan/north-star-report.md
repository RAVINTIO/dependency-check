---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-15T04:54:24Z
**North star:** `plan/north-star.md`

## Summary

The goal "Clear the backlog" closed with 17 features shipped and no open backlog entry. The licence and maintenance checks also serve PyPI, Go, Rust, Ruby, PHP, NuGet, Java, Swift, Dart, and Elixir packages. Maven and sbt projects resolve on request. Git history holds the report for the previous goal, which closed on 2026-12-14.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 39 | 0000069-stackage-snapshot-read | Stackage snapshot read | [#41](https://github.com/RAVINTIO/dependency-check/pull/41) | 0.34.0 |
| 40 | 0000053-yarn-workspace-manifests | Yarn workspace manifests | [#42](https://github.com/RAVINTIO/dependency-check/pull/42) | 0.35.0 |
| 41 | 0000068-bioconductor-packages | Bioconductor packages | [#43](https://github.com/RAVINTIO/dependency-check/pull/43) | 0.36.0 |
| 42 | 0000070-vcpkg-baseline-resolution | vcpkg baseline resolution | [#44](https://github.com/RAVINTIO/dependency-check/pull/44) | 0.37.0 |
| 43 | 0000065-action-commit-lookup | Action commit lookup | [#45](https://github.com/RAVINTIO/dependency-check/pull/45) | 0.38.0 |
| 44 | 0000062-maven-github-mode | Maven resolution in GitHub mode | [#46](https://github.com/RAVINTIO/dependency-check/pull/46) | 0.39.0 |
| 45 | 0000055-pypi-registry-checks | PyPI registry checks | [#47](https://github.com/RAVINTIO/dependency-check/pull/47) | 0.40.0 |
| 46 | 0000056-go-registry-checks | Go registry checks | [#48](https://github.com/RAVINTIO/dependency-check/pull/48) | 0.41.0 |
| 47 | 0000057-rust-registry-checks | Rust registry checks | [#49](https://github.com/RAVINTIO/dependency-check/pull/49) | 0.42.0 |
| 48 | 0000058-ruby-registry-checks | Ruby registry checks | [#50](https://github.com/RAVINTIO/dependency-check/pull/50) | 0.43.0 |
| 49 | 0000059-php-registry-checks | PHP registry checks | [#51](https://github.com/RAVINTIO/dependency-check/pull/51) | 0.44.0 |
| 50 | 0000060-dotnet-registry-checks | .NET registry checks | [#52](https://github.com/RAVINTIO/dependency-check/pull/52) | 0.45.0 |
| 51 | 0000061-java-registry-checks | Java registry checks and hashes | [#53](https://github.com/RAVINTIO/dependency-check/pull/53) | 0.46.0 |
| 52 | 0000063-swift-registry-checks | Swift registry checks | [#54](https://github.com/RAVINTIO/dependency-check/pull/54) | 0.47.0 |
| 53 | 0000064-dart-registry-checks | Dart registry checks | [#55](https://github.com/RAVINTIO/dependency-check/pull/55) | 0.48.0 |
| 54 | 0000066-hex-registry-checks | Hex registry checks | [#56](https://github.com/RAVINTIO/dependency-check/pull/56) | 0.49.0 |
| 55 | 0000067-sbt-resolver | sbt resolver | [#57](https://github.com/RAVINTIO/dependency-check/pull/57) | 0.50.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| [ADR-0046](../docs/adr/0046-backlog-roadmap-split.md) | Backlog roadmap split | agent |
| [ADR-0047](../docs/adr/0047-stackage-snapshot-read.md) | Stackage snapshot read | agent |
| [ADR-0048](../docs/adr/0048-yarn-workspace-members.md) | Yarn workspace members | agent |
| [ADR-0049](../docs/adr/0049-bioconductor-records.md) | Bioconductor records | agent |
| [ADR-0050](../docs/adr/0050-vcpkg-baseline-versions.md) | vcpkg baseline versions | agent |
| [ADR-0051](../docs/adr/0051-action-commit-tags.md) | Action commit tags | agent |
| [ADR-0052](../docs/adr/0052-maven-github-mode.md) | Maven in GitHub mode | agent |
| [ADR-0053](../docs/adr/0053-pypi-registry-checks.md) | PyPI registry checks | agent |
| [ADR-0054](../docs/adr/0054-go-registry-checks.md) | Go registry checks | agent |
| [ADR-0055](../docs/adr/0055-rust-registry-checks.md) | Rust registry checks | agent |
| [ADR-0056](../docs/adr/0056-ruby-registry-checks.md) | Ruby registry checks | agent |
| [ADR-0057](../docs/adr/0057-php-registry-checks.md) | PHP registry checks | agent |
| [ADR-0058](../docs/adr/0058-dotnet-registry-checks.md) | .NET registry checks | agent |
| [ADR-0059](../docs/adr/0059-java-registry-checks.md) | Java registry checks and Gradle hashes | agent |
| [ADR-0060](../docs/adr/0060-swift-registry-checks.md) | Swift registry checks | agent |
| [ADR-0061](../docs/adr/0061-dart-registry-checks.md) | Dart registry checks | agent |
| [ADR-0062](../docs/adr/0062-hex-registry-checks.md) | Elixir registry checks | agent |
| [ADR-0063](../docs/adr/0063-sbt-resolver.md) | sbt resolver | agent |

## Stops

None

## Open items

None
