---
title: "Discovery - 0000059-php-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000059-php-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000058-ruby-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #50) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.43.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0034 (Packagist adapter), ADR-0045 (C++ checks), ADR-0053 (PyPI checks), ADR-0054 (PHP checks).
- Baseline: clean-clone `npm test`, 1483 passed, 0 failed.
- Backlog: this row closes entry 0000056.

### Packagist data

- `composer.lock` already holds each package's `license`, and `composer-lock.mjs` keeps it on the record.
- `GET https://repo.packagist.org/p2/{vendor}/{name}.json` serves one package with no token. Its first version entry holds `abandoned` and `source`. Later entries hold only changed fields.
- `swiftmailer/swiftmailer` reads `abandoned: "symfony/mailer"` and a GitHub `source.url`. `laravel/framework` reads 1,029,823 bytes.
- An unknown package answers 404.
- ADR-0054 set the release-data shape that both checks take from the `infos` map.
