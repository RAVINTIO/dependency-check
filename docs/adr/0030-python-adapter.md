---
title: "ADR 0030: Python adapter"
summary: "How the scanner reads Python lockfiles through a TOML subset reader and a PyPI adapter, and which checks serve PyPI."
status: "proposed"
component: "scanner"
version: "0.18.0"
---
# ADR-0030 - Python adapter

**Feature:** 0000036-python
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T23:18:28Z

## Context

Python repos hold `uv.lock`, `poetry.lock`, `Pipfile.lock`, or `requirements.txt`. Two of these are TOML. ADR-0002 allows no runtime dependency, so no TOML library can come in.

## Decision

- A TOML subset reader serves both TOML lockfiles. It refuses multi-line strings, bare dates, duplicate keys, and tables defined twice.
- A PyPI adapter with id `pypi` reads all four forms. Names take the PEP 503 normal form.
- The adapter gains `readManifest`. It reads `pyproject.toml` for Poetry and `Pipfile` for Pipenv.
- Every pinned `requirements.txt` line reads direct and runtime.
- A `sha256:` hash becomes an SRI token, so `integrity-missing` and the SBOM read it.
- OSV queries take the ecosystem from the record. The known-vulnerability check serves `pypi`.
- Licence, maintenance, and registry checks stay npm-only until a PyPI client lands.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| A full TOML 1.0 parser | Complete, but large for forms no lockfile writes | Rejected |
| Read `pip-compile` `# via` comments for direct flags | Closer to the truth, but other tools write no such comment | Rejected |
| A PyPI JSON client in this row | Serves more checks, but doubles the row | Deferred to the backlog |

## Consequences

- Python repos get OSV, hash, and SBOM results.
- A TOML form outside the subset fails closed with exit 4 and a line number.
