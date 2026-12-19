---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-19T12:35:02Z
**North star:** `plan/north-star.md`

## Summary

The goal "Detect new malware before its advisory, and close the Swift live-fixture gap" closed with 3 features shipped. PyPI joins the registry identity check, and the live corpus audit now catches 5 of 5 PyPI records. A young npm package with 1 maintainer and an install script blocks. Swift stats fall back to deps.dev, and live deps.dev Swift reads back the tests. Git history holds the report for the previous goal.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 75 | 0000092-pypi-registry-identity | PyPI registry identity | [#83](https://github.com/RAVINTIO/dependency-check/pull/83) | 0.70.0 |
| 76 | 0000093-young-npm-malware-block | Young npm malware block | [#84](https://github.com/RAVINTIO/dependency-check/pull/84) | 0.71.0 |
| 77 | 0000094-swift-live-fixtures | Swift live fixtures | [#85](https://github.com/RAVINTIO/dependency-check/pull/85) | 0.72.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| [ADR-0086](../docs/adr/0086-malware-detection-roadmap-split.md) | Malware detection roadmap split | agent |
| [ADR-0087](../docs/adr/0087-pypi-registry-identity.md) | PyPI registry identity | agent |
| [ADR-0088](../docs/adr/0088-young-npm-malware-block.md) | Young npm malware block | agent |
| [ADR-0089](../docs/adr/0089-swift-depsdev-fallback.md) | Swift deps.dev fallback | agent |

## Closed with a recorded reason

None.

## Stops

None.

## Open items

- Backlog 0000095: young npm malware with no install script, such as `stonebrook-amber`, still gets only a warn (ADR-0088).
