---
title: "Discovery - 0000101-ci-hardening"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000101-ci-hardening

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000100-module-split-2026-12-20` |
| Git pre-flight | `feat/0000101-ci-hardening starts at origin/main (PR #91) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.77.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0090 (code improvement roadmap).
- Baseline: clean-clone `npm test`, 1921 passed, 0 failed.
- Backlog: open entries 0000095, 0000102. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### CI audit

- `ravintio.yml:27` puts `${{ github.base_ref }}` straight into a `run:` script. Other steps already pass inputs through `env`.
- No `.github/dependabot.yml`.
- `pack-tests` runs on the runner's own Node, as ADR-0024 chose.
- No CODEOWNERS. `package.json` is private, with no `files` allowlist.
