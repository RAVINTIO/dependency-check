---
title: "Discovery - 0000107-action-bumps-codeowners"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000107-action-bumps-codeowners

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000109-young-npm-no-install-script-2026-12-21` |
| Git pre-flight | `feat/0000107-action-bumps-codeowners starts at origin/main (PR #101) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.84.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0095 (CI hardening), ADR-0096 (Stryker parity roadmap).
- Baseline: clean-clone `npm test`, 2238 passed, 0 failed.
- Backlog: open entries 0000111. Decide each one.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### CI gaps

- Dependabot PR #93 bumps `actions/setup-node` from 4.4.0 to 7.2.0, pinned to `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`.
- Dependabot PR #94 bumps `actions/checkout` from 4.4.0 to 7.0.1, pinned to `3d3c42e5aac5ba805825da76410c181273ba90b1`.
- `git ls-remote` shows both SHAs as the tag commits upstream.
- No CODEOWNERS file exists. The human named `@martinjmayer` as the code owner.
