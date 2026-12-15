---
title: "Discovery - 0000055-pypi-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000055-pypi-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000062-maven-github-mode-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #46) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.39.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0030 (PyPI adapter), ADR-0045 (C++ licence and maintenance), ADR-0046 (backlog split).
- Baseline: clean-clone `npm test`, 1464 passed, 0 failed.
- Backlog: this row closes entry 0000055.

### PyPI registry data

- The licence and maintenance checks serve npm and C++. C++ data comes from `cpp-ports.mjs`, a cached client with no credentials.
- `https://pypi.org/pypi/{name}/{version}/json` gives `info.license`, `info.license_expression`, `info.classifiers`, `info.project_urls`, and `info.yanked`.
- `requests` 2.31.0 declares `license: Apache 2.0`, which is no licence id, and the classifier `License :: OSI Approved :: Apache Software License`.
- `urllib3` 2.0.0 reads `yanked: true` with a reason. The body held 51,600 bytes.
- The maintenance check reads a GitHub repo's Scorecard through deps.dev for C++ packages. The same path serves a PyPI project URL on GitHub.

### Lockfiles

- `pdm.lock` holds `[[package]]` tables with `name`, `version`, `groups`, `files` hashes, and `dependencies` as requirement strings.
- `pylock.toml` (PEP 751) holds `[[packages]]` tables with `name`, `version`, optional `dependencies`, and wheel and sdist hashes.
- The TOML subset reader handles arrays of tables, dotted keys, and inline tables. `pyproject.toml` already gives Poetry and uv direct names.
