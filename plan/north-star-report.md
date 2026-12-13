---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-13T12:30:32Z
**North star:** `plan/north-star.md`

## Summary

Dependency Check scans every npm lockfile that a GitHub token or a local folder exposes, and decides allow, warn, or block per package version. It covers all 7 north-star check areas, and 5 bug-hunt rounds hardened it. Function-level reachability stays open, as OSV npm records name no vulnerable function.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 1 | 0000001-scan-skeleton | Scan skeleton | [#1](https://github.com/RAVINTIO/dependency-check/pull/1) | 0.1.0 |
| 2 | 0000002-known-vulnerabilities | Known vulnerabilities | [#2](https://github.com/RAVINTIO/dependency-check/pull/2) | 0.2.0 |
| 3 | 0000003-exploit-priority | Exploit priority | [#3](https://github.com/RAVINTIO/dependency-check/pull/3) | 0.3.0 |
| 4 | 0000024-bug-hunt-round-1 | Bug hunt round 1 | [#4](https://github.com/RAVINTIO/dependency-check/pull/4) | 0.3.1 |
| 5 | 0000025-bug-hunt-round-2 | Bug hunt round 2 | [#5](https://github.com/RAVINTIO/dependency-check/pull/5) | 0.3.2 |
| 6 | 0000026-bug-hunt-round-3 | Bug hunt round 3 | [#6](https://github.com/RAVINTIO/dependency-check/pull/6) | 0.3.3 |
| 7 | 0000027-bug-hunt-round-4 | Bug hunt round 4 | [#7](https://github.com/RAVINTIO/dependency-check/pull/7) | 0.3.4 |
| 8 | 0000028-bug-hunt-round-5 | Bug hunt round 5 | [#8](https://github.com/RAVINTIO/dependency-check/pull/8) | 0.3.5 |
| 9 | 0000004-registry-identity | Registry identity | [#9](https://github.com/RAVINTIO/dependency-check/pull/9) | 0.4.0 |
| 10 | 0000005-name-traps | Name traps | [#10](https://github.com/RAVINTIO/dependency-check/pull/10) | 0.5.0 |
| 11 | 0000006-build-provenance | Build provenance | [#11](https://github.com/RAVINTIO/dependency-check/pull/11) | 0.6.0 |
| 12 | 0000033-source-diff | Source diff | [#12](https://github.com/RAVINTIO/dependency-check/pull/12) | 0.7.0 |
| 13 | 0000007-maintenance-health | Maintenance health | [#13](https://github.com/RAVINTIO/dependency-check/pull/13) | 0.8.0 |
| 14 | 0000008-release-behaviour | Release behaviour | [#14](https://github.com/RAVINTIO/dependency-check/pull/14) | 0.9.0 |
| 15 | 0000009-capability-diff | Capability diff | [#15](https://github.com/RAVINTIO/dependency-check/pull/15) | 0.10.0 |
| 16 | 0000010-reputation | Reputation | [#16](https://github.com/RAVINTIO/dependency-check/pull/16) | 0.11.0 |
| 17 | 0000011-licence-sbom | Licence and SBOM | [#17](https://github.com/RAVINTIO/dependency-check/pull/17) | 0.12.0 |
| 18 | 0000012-policy-reachability | Policy and reachability | [#18](https://github.com/RAVINTIO/dependency-check/pull/18) | 0.13.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| [ADR-0001](../docs/adr/0001-roadmap-split.md) | Roadmap split for the dependency-check north star | agent |
| [ADR-0002](../docs/adr/0002-node-zero-dependency-stack.md) | Node.js 22 with zero runtime dependencies | agent |
| [ADR-0003](../docs/adr/0003-scanner-owns-scan-reports.md) | The scanner owns the scan report files | agent |
| [ADR-0004](../docs/adr/0004-check-plugins-and-decision-rule.md) | Check plug-ins and the decision rule | agent |
| [ADR-0005](../docs/adr/0005-osv-advisories-and-severity-policy.md) | OSV advisories, the prepare step, and the severity policy | agent |
| [ADR-0006](../docs/adr/0006-finding-advisory-field.md) | An optional advisory object on findings | agent |
| [ADR-0007](../docs/adr/0007-exploit-weighting-with-epss-and-kev.md) | Exploit weighting with EPSS and the CISA KEV list | agent |
| [ADR-0008](../docs/adr/0008-exploit-fields-on-advisory.md) | Exploit fields on the advisory object | agent |
| [ADR-0009](../docs/adr/0009-bug-hunt-rounds.md) | Five bug hunt rounds before the remaining check areas | agent |
| [ADR-0010](../docs/adr/0010-lockfile-and-advisory-input-rules.md) | Lockfile and advisory input rules from bug hunt round 1 | agent |
| [ADR-0011](../docs/adr/0011-network-failure-rules.md) | Network failure rules from bug hunt round 2 | agent |
| [ADR-0012](../docs/adr/0012-score-and-advisory-rules.md) | Score and advisory rules from bug hunt round 3 | agent |
| [ADR-0013](../docs/adr/0013-report-and-cli-rules.md) | Report and CLI rules from bug hunt round 4 | agent |
| [ADR-0014](../docs/adr/0014-whole-system-rules.md) | Whole-system rules from bug hunt round 5 | agent |
| [ADR-0015](../docs/adr/0015-registry-identity-rules.md) | Registry identity rules | agent |
| [ADR-0016](../docs/adr/0016-name-trap-rules.md) | Name trap rules | agent |
| [ADR-0017](../docs/adr/0017-build-provenance-rules.md) | Build provenance rules | agent |
| [ADR-0018](../docs/adr/0018-source-diff-rules.md) | Source diff rules | agent |
| [ADR-0019](../docs/adr/0019-maintenance-health-rules.md) | Maintenance health rules | agent |
| [ADR-0020](../docs/adr/0020-release-behaviour-rules.md) | Release behaviour rules | agent |
| [ADR-0021](../docs/adr/0021-capability-diff-rules.md) | Capability diff rules | agent |
| [ADR-0022](../docs/adr/0022-reputation-rules.md) | Reputation rules | agent |
| [ADR-0023](../docs/adr/0023-licence-rules-and-sbom.md) | Licence rules and SBOM | agent |
| [ADR-0024](../docs/adr/0024-policy-and-reachability.md) | Policy and reachability | agent |

## Stops

None.

## Open items

- 0000013-lockfile-v1-support: The parser rejects npm 6 lockfiles, so repos on lockfile v1 go unscanned.
- 0000030-shrinkwrap-lockfile: The scan never reads npm-shrinkwrap.json, which npm prefers over package-lock.json.
- 0000031-fail-closed-empty-scan: A scan that skips every repo exits 0, so a CI gate passes with nothing checked.
- 0000032-workspace-direct-deps: The parser reads direct dependencies from the root entry only. A dependency that a workspace declares comes out as not direct.
- 0000012-policy-reachability: function-level reachability needs a data source that names the vulnerable function.
