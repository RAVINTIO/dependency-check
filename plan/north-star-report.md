---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-18T02:56:14Z
**North star:** `plan/north-star.md`

## Summary

The goal "Harden, speed up, and widen the output of the scanner" closed with 6 features shipped. Scans now write SARIF 2.1.0 and CycloneDX VEX files. A one-hour disk cache and parallel reads cut repeat and first-run scan time. Live deps.dev Go reads became replay fixtures. A malicious corpus audit measured what the checks catch before an advisory exists. Git history holds the report for the previous goal.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 69 | 0000084-sarif-output | SARIF output | [#75](https://github.com/RAVINTIO/dependency-check/pull/75) | 0.64.0 |
| 70 | 0000085-vex-output | CycloneDX VEX output | [#76](https://github.com/RAVINTIO/dependency-check/pull/76) | 0.65.0 |
| 71 | 0000086-registry-cache | Registry read cache | [#77](https://github.com/RAVINTIO/dependency-check/pull/77) | 0.66.0 |
| 72 | 0000087-parallel-registry-reads | Parallel registry reads | [#78](https://github.com/RAVINTIO/dependency-check/pull/78) | 0.67.0 |
| 73 | 0000088-live-fixture-verification | Live fixture verification | [#79](https://github.com/RAVINTIO/dependency-check/pull/79) | 0.68.0 |
| 74 | 0000089-malicious-corpus-audit | Malicious corpus audit | [#80](https://github.com/RAVINTIO/dependency-check/pull/80) | 0.69.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| [ADR-0079](../docs/adr/0079-hardening-goal-roadmap-split.md) | Hardening goal roadmap split | agent |
| [ADR-0080](../docs/adr/0080-sarif-output.md) | SARIF output | agent |
| [ADR-0081](../docs/adr/0081-vex-output.md) | CycloneDX VEX output | agent |
| [ADR-0082](../docs/adr/0082-registry-cache.md) | Registry read cache | agent |
| [ADR-0083](../docs/adr/0083-parallel-registry-reads.md) | Parallel registry reads | agent |
| [ADR-0084](../docs/adr/0084-live-fixture-verification.md) | Live fixture verification | agent |
| [ADR-0085](../docs/adr/0085-malicious-corpus-audit.md) | Malicious corpus audit | agent |

## Closed with a recorded reason

- Swift live fixtures: `api.github.com` answers 403 from this session (ADR-0084).

## Stops

None.

## Open items

- Backlog 0000090: no check flags a removed or young PyPI package. The corpus audit missed 5 of 5 PyPI packages without the advisory.
- Backlog 0000091: young npm malware gets a warn, not a block, without its advisory.
