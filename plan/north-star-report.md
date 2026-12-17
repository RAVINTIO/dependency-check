---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-17T01:57:00Z
**North star:** `plan/north-star.md`

## Summary

The goal "Close the gaps the gap-closing goal recorded with a reason" closed with 4 features shipped. Maven and sbt jars now confirm their hash against Maven Central. Go and Swift packages gained reputation checks, and PyPI gained a weekly download count. CRAN packages read DESCRIPTION files from CRAN first. Git history holds the report for the previous goal.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 65 | 0000080-maven-central-checksums | Maven Central checksums | [#69](https://github.com/RAVINTIO/dependency-check/pull/69) | 0.60.0 |
| 66 | 0000081-go-swift-reputation | Go and Swift reputation | [#70](https://github.com/RAVINTIO/dependency-check/pull/70) | 0.61.0 |
| 67 | 0000082-weekly-download-sources | Weekly download sources | [#71](https://github.com/RAVINTIO/dependency-check/pull/71) | 0.62.0 |
| 68 | 0000083-cran-direct | CRAN direct | [#72](https://github.com/RAVINTIO/dependency-check/pull/72) | 0.63.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| [ADR-0074](../docs/adr/0074-reason-gap-roadmap-split.md) | Reason-gap goal roadmap split | agent |
| [ADR-0075](../docs/adr/0075-maven-central-checksums.md) | Maven Central checksums | agent |
| [ADR-0076](../docs/adr/0076-go-swift-reputation.md) | Go and Swift reputation | agent |
| [ADR-0077](../docs/adr/0077-pypi-weekly-downloads.md) | Weekly download sources | agent |
| [ADR-0078](../docs/adr/0078-cran-direct.md) | CRAN direct | agent |

## Closed with a recorded reason

- NuGet, RubyGems, and pub weekly downloads: no source serves a 7-day count (ADR-0077).

## Stops

| Feature id | Stop | Resolution |
|-----------|------|-----------|
| 0000082-weekly-download-sources | The session proxy blocked pypistats.org, the NuGet search host, and cran.r-project.org | The human approved adding the three hosts to the environment |

## Open items

- Swift reputation: the session proxy blocks GitHub API reads, so no live Swift warning ran. Unit tests cover the rule.
