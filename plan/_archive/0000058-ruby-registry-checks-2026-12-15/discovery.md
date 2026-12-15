---
title: "Discovery - 0000058-ruby-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000058-ruby-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000057-rust-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #49) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.42.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0033 (RubyGems adapter), ADR-0045 (C++ checks), ADR-0053 (PyPI checks), ADR-0054 (Ruby checks).
- Baseline: clean-clone `npm test`, 1479 passed, 0 failed.
- Backlog: this row closes entry 0000056.

### RubyGems version data

- `GET https://rubygems.org/api/v2/rubygems/{name}/versions/{version}.json` serves one gem version with no token. `rails` 7.1.0 reads `licenses: ["MIT"]` and `source_code_uri` on GitHub, in 2,568 bytes.
- deps.dev serves the `rubygems` system too, but gives no record for a yanked version.
- RubyGems answers 404 for the yanked `rest-client` 1.6.13 and `strong_password` 0.0.7. A 404 for a gem whose lockfile source is `rubygems.org` marks it yanked or removed.
- `gemfile-lock.mjs` keeps each gem's `remote` in `resolved`, so the client can skip gems from other sources.
- ADR-0054 set the release-data shape that both checks take from the `infos` map.
