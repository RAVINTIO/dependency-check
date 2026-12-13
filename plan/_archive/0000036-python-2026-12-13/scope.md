---
title: "Scope - python"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.18.0"
---
# Scope - python

**Feature:** 0000036-python
**Version:** 0.18.0

## In Scope
- `uv.lock`, `poetry.lock`, `Pipfile.lock`, and pinned `requirements.txt` lines.
- `pyproject.toml` and `Pipfile` as companion manifests.
- OSV advisories, hash findings, and SBOM entries for PyPI packages.

## Out of Scope
- `pdm.lock`, `pylock.toml`, and `setup.py`.
- Nested `-r` and `-c` includes in requirements files.
- An availability target for a local CLI.

## Deferred
- Licence, maintenance, reputation, and registry checks for PyPI. They block nothing in this row.
