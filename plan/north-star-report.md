---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-15T23:41:20Z
**North star:** `plan/north-star.md`

## Summary

The goal "Close the gaps the backlog goal left out of scope" closed with 9 features shipped. Registry identity now serves crates, gems, Composer, NuGet, pub, and Hex packages. Reputation now serves crates.io, Packagist, hex.pm, PyPI, and Maven packages. CRAN, Bioconductor, Hackage, and GitHub Actions gained licence and maintenance checks. Git history holds the report for the previous goal, which closed on 2026-12-15.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 56 | 0000071-resolved-tree-hashes | Resolved tree hashes | [#59](https://github.com/RAVINTIO/dependency-check/pull/59) | 0.51.0 |
| 57 | 0000072-private-registry-hosts | Private registry hosts | [#60](https://github.com/RAVINTIO/dependency-check/pull/60) | 0.52.0 |
| 58 | 0000073-actions-registry-checks | Actions registry checks | [#61](https://github.com/RAVINTIO/dependency-check/pull/61) | 0.53.0 |
| 59 | 0000074-cran-registry-checks | CRAN and Bioconductor checks | [#62](https://github.com/RAVINTIO/dependency-check/pull/62) | 0.54.0 |
| 60 | 0000075-hackage-registry-checks | Hackage checks | [#63](https://github.com/RAVINTIO/dependency-check/pull/63) | 0.55.0 |
| 61 | 0000076-crates-gems-reputation | Rust and Ruby reputation | [#64](https://github.com/RAVINTIO/dependency-check/pull/64) | 0.56.0 |
| 62 | 0000077-packagist-nuget-reputation | PHP and .NET reputation | [#65](https://github.com/RAVINTIO/dependency-check/pull/65) | 0.57.0 |
| 63 | 0000078-pub-hex-reputation | Dart and Elixir reputation | [#66](https://github.com/RAVINTIO/dependency-check/pull/66) | 0.58.0 |
| 64 | 0000079-depsdev-reputation | PyPI, Go, Java, and Swift reputation | [#67](https://github.com/RAVINTIO/dependency-check/pull/67) | 0.59.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| [ADR-0064](../docs/adr/0064-gap-goal-roadmap-split.md) | Gap goal roadmap split | agent |
| [ADR-0065](../docs/adr/0065-resolved-tree-hashes.md) | Resolved tree hashes | agent |
| [ADR-0066](../docs/adr/0066-private-registry-hosts.md) | Private registry hosts | agent |
| [ADR-0067](../docs/adr/0067-actions-registry-checks.md) | Actions registry checks | agent |
| [ADR-0068](../docs/adr/0068-cran-registry-checks.md) | CRAN and Bioconductor checks | agent |
| [ADR-0069](../docs/adr/0069-hackage-registry-checks.md) | Hackage checks | agent |
| [ADR-0070](../docs/adr/0070-crates-gems-reputation.md) | Rust and Ruby reputation | agent |
| [ADR-0071](../docs/adr/0071-packagist-nuget-reputation.md) | PHP and .NET reputation | agent |
| [ADR-0072](../docs/adr/0072-pub-hex-reputation.md) | Dart and Elixir reputation | agent |
| [ADR-0073](../docs/adr/0073-depsdev-reputation.md) | PyPI and Maven reputation | agent |

## Closed with a recorded reason

- RubyGems, NuGet, and pub reputation: each registry serves no weekly download count (ADR-0070, ADR-0071, ADR-0072).
- Go, NuGet, and Swift dependents: deps.dev serves none for them (ADR-0073).
- Hex spike rule: hex.pm serves no monthly count (ADR-0072).
- Goal item 2 named Maven Central checksum files. The build hashes the resolved local jars instead (ADR-0065).

## Stops

None

## Open items

None
