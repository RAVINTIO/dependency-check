---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-31T12:12:12Z
**North star:** `plan/north-star.md`

## Summary

The behaviour-based malware goal is met. The scanner now folds JavaScript constants, joins, and decodes with no code run. It blocks run-time redirects, obfuscated install scripts, exfiltration, PyPI and RubyGems install signals, and known campaign shapes. The benchmark scores all 5 rules at precision 1 and recall 1. A live study flagged 52 of 52 campaign packages and gave 0 hits on 200 popular npm packages.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 95 | 0000118-malware-benchmark | Malware benchmark | [#111](https://github.com/RAVINTIO/dependency-check/pull/111) | 0.90.0 |
| 96 | 0000119-js-analyser-core | Behaviour analyser core | [#111](https://github.com/RAVINTIO/dependency-check/pull/111) | 0.91.0 |
| 97 | 0000120-runtime-redirect | Run-time redirect | [#111](https://github.com/RAVINTIO/dependency-check/pull/111) | 0.92.0 |
| 98 | 0000121-obfuscated-install | Obfuscated install scripts | [#112](https://github.com/RAVINTIO/dependency-check/pull/112) | 0.93.0 |
| 99 | 0000122-exfiltration | Exfiltration | [#112](https://github.com/RAVINTIO/dependency-check/pull/112) | 0.94.0 |
| 100 | 0000123-pypi-content | PyPI content signals | [#113](https://github.com/RAVINTIO/dependency-check/pull/113) | 0.95.0 |
| 101 | 0000124-rubygems-content | RubyGems content signals | [#113](https://github.com/RAVINTIO/dependency-check/pull/113) | 0.96.0 |
| 102 | 0000125-campaign-fingerprints | Campaign detection | [#114](https://github.com/RAVINTIO/dependency-check/pull/114) | 0.97.0 |
| 103 | 0000126-malware-remeasure | Malware re-measure | [#114](https://github.com/RAVINTIO/dependency-check/pull/114) | 0.98.0 |
| 104 | 0000128-supervise-commit-check | Supervise commit check | [#114](https://github.com/RAVINTIO/dependency-check/pull/114) | 0.98.0 |

## Speed

Goal to merge: 1.4 hours across 8 runs
Active: 2.0 hours. Ship share: 45%

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| ADR-0103 | Behaviour-based malware roadmap | agent |
| ADR-0104 | Obfuscated install script block | agent |
| ADR-0105 | Exfiltration rule | agent |
| ADR-0106 | PyPI content signals | agent |
| ADR-0107 | RubyGems content signals | agent |
| ADR-0108 | Campaign fingerprints | agent |
| ADR-0109 | No stop for a context clear | human |
| ADR-0110 | Malware re-measure | agent |
| ADR-0111 | Supervise commits stay out of phase timing | agent |

## Stops

| Feature id | Stop | Resolution |
|-----------|------|-----------|
| 0000126-malware-remeasure | `build-log-check` counted the human's `Supervise:` pack edit as a P2 artifact | The human chose a fix to check 10 (row 0000128, ADR-0111) over a commit date change |

## Open items

- 0000127: Mutate test temp cleanup race (low).
