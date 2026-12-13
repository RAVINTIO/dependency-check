---
title: "Discovery - 0000036-python"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000036-python

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000054-pnpm-11-lockfile-2026-12-13` |
| Git pre-flight | `feat/0000036-python starts at origin/main (PR #23) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.17.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0028 (pnpm rules).
- Baseline: clean-clone `npm test`, 1311 passed, 0 failed.
- Backlog: open entries 0000053. Decide each one.

### Python lockfiles

- Samples: `poetry.lock` and `pyproject.toml` from `python-poetry/poetry`, `uv.lock` and `pyproject.toml` from `astral-sh/uv`, `Pipfile.lock` from `pypa/pipenv`, and `requirements.txt` from `psf/requests`.
- `poetry.lock` is TOML. Each `[[package]]` holds `name`, `version`, `groups` (2.x) or `category` (1.x), and `files` with `sha256:` hashes.
- `uv.lock` is TOML. Each `[[package]]` holds `name`, `version`, `source`, `dependencies`, `sdist`, and `wheels`. A workspace member has `source = { editable = "." }` or `virtual`, with `dev-dependencies` and `optional-dependencies` tables.
- `Pipfile.lock` is JSON with `default` and `develop` maps. Each entry holds `version` as `==x` and `hashes`.
- `requirements.txt` holds one requirement per line. Only `name==version` lines pin a version.
- No sample uses a multi-line string. Each uses inline tables and arrays over many lines.
- `pypi.org/pypi/{name}/{version}/json` answers 200. OSV answers `PyPI` queries with advisories.

### Check coverage

- `osv.mjs` sends the constant ecosystem `npm` in every query, and its cache key omits the ecosystem.
- `sbom.mjs` builds every package URL as `pkg:npm`.
- `integrity-missing` serves every ecosystem and reads SRI strings. A `sha256:` hex hash converts to SRI.
- The other checks read the npm registry or npm tarballs. They stay npm-only in this row.
