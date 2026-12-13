---
title: "Discovery - 0000040-php"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000040-php

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000039-ruby-2026-12-13` |
| Git pre-flight | `feat/0000040-php starts at origin/main (PR #27) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.21.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0033 (Ruby adapter).
- Baseline: clean-clone `npm test`, 1349 passed, 0 failed.
- Backlog: open entries 0000053, 0000055, 0000056, 0000057, 0000058. Decide each one.

### Composer lockfiles

- Samples: `composer.lock` from `composer/composer` and `symfony/demo`, with the `symfony/demo` `composer.json`.
- The file is JSON. `packages` holds runtime packages and `packages-dev` holds dev packages.
- symfony/demo lists 101 runtime and 53 dev packages.
- Each package holds `name`, `version`, `source`, `dist`, `require`, and `license`.
- Symfony versions start with `v`, as in `v7.1.0`. OSV matches `v4.4.0` and `4.4.0` alike for Packagist.
- `dist.shasum` is a SHA-1 digest, and every sample package leaves it empty.
- The lockfile marks no direct package. `composer.json` names them under `require` and `require-dev`.
- `require` also names platform entries such as `php` and `ext-ctype`, which are not packages.
- OSV names the ecosystem `Packagist`. The purl type is `composer`.
