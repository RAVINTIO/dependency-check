---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-14T06:44:29Z
**North star:** `plan/north-star.md`

## Summary

Dependency Check now reads lockfiles for npm and 14 more ecosystems, in any folder of a repo. Every ecosystem with an OSV feed gets the vulnerability check and SBOM entries. C++ packages get an inventory with licence and maintenance checks and a not-assessed mark. Most checks beyond vulnerabilities still serve npm only, and backlog entries cover the rest. The report for the first goal, which closed on 2026-12-13, sits in git history.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 19 | 0000034-ecosystem-adapters | Ecosystem adapters | [#20](https://github.com/RAVINTIO/dependency-check/pull/20) | 0.14.0 |
| 20 | 0000035-npm-lockfile-forms | npm lockfile forms | [#21](https://github.com/RAVINTIO/dependency-check/pull/21) | 0.15.0 |
| 21 | 0000052-pnpm-yarn-berry | pnpm and Yarn Berry | [#22](https://github.com/RAVINTIO/dependency-check/pull/22) | 0.16.0 |
| 22 | 0000054-pnpm-11-lockfile | pnpm 11 lockfiles | [#23](https://github.com/RAVINTIO/dependency-check/pull/23) | 0.17.0 |
| 23 | 0000036-python | Python | [#24](https://github.com/RAVINTIO/dependency-check/pull/24) | 0.18.0 |
| 24 | 0000037-go | Go | [#25](https://github.com/RAVINTIO/dependency-check/pull/25) | 0.19.0 |
| 25 | 0000038-rust | Rust | [#26](https://github.com/RAVINTIO/dependency-check/pull/26) | 0.20.0 |
| 26 | 0000039-ruby | Ruby | [#27](https://github.com/RAVINTIO/dependency-check/pull/27) | 0.21.0 |
| 27 | 0000040-php | PHP | [#28](https://github.com/RAVINTIO/dependency-check/pull/28) | 0.22.0 |
| 28 | 0000041-dotnet | .NET | [#29](https://github.com/RAVINTIO/dependency-check/pull/29) | 0.23.0 |
| 29 | 0000042-java-gradle | Java with Gradle | [#30](https://github.com/RAVINTIO/dependency-check/pull/30) | 0.24.0 |
| 30 | 0000043-java-maven | Java with Maven | [#31](https://github.com/RAVINTIO/dependency-check/pull/31) | 0.25.0 |
| 31 | 0000044-swift | Swift | [#32](https://github.com/RAVINTIO/dependency-check/pull/32) | 0.26.0 |
| 32 | 0000045-dart | Dart | [#33](https://github.com/RAVINTIO/dependency-check/pull/33) | 0.27.0 |
| 33 | 0000046-github-actions | GitHub Actions | [#34](https://github.com/RAVINTIO/dependency-check/pull/34) | 0.28.0 |
| 34 | 0000047-elixir | Elixir | [#35](https://github.com/RAVINTIO/dependency-check/pull/35) | 0.29.0 |
| 35 | 0000048-scala | Scala | [#36](https://github.com/RAVINTIO/dependency-check/pull/36) | 0.30.0 |
| 36 | 0000049-r | R | [#37](https://github.com/RAVINTIO/dependency-check/pull/37) | 0.31.0 |
| 37 | 0000050-haskell | Haskell | [#38](https://github.com/RAVINTIO/dependency-check/pull/38) | 0.32.0 |
| 38 | 0000051-cpp-inventory | C++ inventory | [#39](https://github.com/RAVINTIO/dependency-check/pull/39) | 0.33.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| [ADR-0025](../docs/adr/0025-ecosystem-roadmap-split.md) | Roadmap split for the ecosystem expansion | agent |
| [ADR-0026](../docs/adr/0026-ecosystem-adapters-and-lockfile-search.md) | Ecosystem adapters and lockfile search | agent |
| [ADR-0027](../docs/adr/0027-npm-lockfile-forms.md) | npm lockfile forms | agent |
| [ADR-0028](../docs/adr/0028-pnpm-and-yarn-berry.md) | pnpm and Yarn 2+ lockfiles | agent |
| [ADR-0029](../docs/adr/0029-pnpm-11-lockfile.md) | pnpm 11 lockfiles | agent |
| [ADR-0030](../docs/adr/0030-python-adapter.md) | Python adapter | agent |
| [ADR-0031](../docs/adr/0031-go-adapter.md) | Go adapter | agent |
| [ADR-0032](../docs/adr/0032-rust-adapter.md) | Rust adapter | agent |
| [ADR-0033](../docs/adr/0033-ruby-adapter.md) | Ruby adapter | agent |
| [ADR-0034](../docs/adr/0034-php-adapter.md) | PHP adapter | agent |
| [ADR-0035](../docs/adr/0035-dotnet-adapter.md) | .NET adapter | agent |
| [ADR-0036](../docs/adr/0036-gradle-adapter.md) | Gradle adapter | agent |
| [ADR-0037](../docs/adr/0037-maven-resolver.md) | Maven resolver | agent |
| [ADR-0038](../docs/adr/0038-swift-adapter.md) | Swift adapter | agent |
| [ADR-0039](../docs/adr/0039-pub-adapter.md) | Pub adapter | agent |
| [ADR-0040](../docs/adr/0040-actions-adapter.md) | GitHub Actions adapter | agent |
| [ADR-0041](../docs/adr/0041-hex-adapter.md) | Hex adapter | agent |
| [ADR-0042](../docs/adr/0042-sbt-lockfile.md) | sbt lockfile | agent |
| [ADR-0043](../docs/adr/0043-cran-adapter.md) | CRAN adapter | agent |
| [ADR-0044](../docs/adr/0044-hackage-adapter.md) | Hackage adapter | agent |
| [ADR-0045](../docs/adr/0045-cpp-inventory.md) | C++ inventory | agent |

## Stops

None

## Open items

- 0000053: yarn workspace manifests, priority medium.
- 0000055: PyPI registry checks, priority medium.
- 0000056: Go registry checks, priority medium.
- 0000057: Rust registry checks, priority medium.
- 0000058: Ruby registry checks, priority medium.
- 0000059: PHP registry checks, priority medium.
- 0000060: .NET registry checks, priority medium.
- 0000061: Java registry checks and hashes, priority medium.
- 0000062: Maven resolution in GitHub mode, priority medium.
- 0000063: Swift registry checks, priority medium.
- 0000064: Dart registry checks, priority medium.
- 0000065: Action commit lookup, priority medium.
- 0000066: Hex registry checks, priority medium.
- 0000067: sbt resolver, priority high.
- 0000068: Bioconductor packages, priority medium.
- 0000069: Stackage snapshot read, priority high.
- 0000070: vcpkg baseline resolution, priority medium.
