---
title: "Verification Report - 0000036-python"
summary: "Acceptance criteria checked by scanning real Python lockfiles."
---
# Verification Report - 0000036-python

## Setup

The agent copied real lockfiles from `astral-sh/uv`, `python-poetry/poetry`, and `pypa/pipenv` into scratch folders. It also wrote a pinned requirements file and a TOML file with a multi-line string. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 uv and Poetry | CLI run | verified | uv: 101 packages, 24 direct, exit 1 on 2 critical advisories. Poetry with `pyproject.toml`: 77 packages, exit 0 |
| AC-2 Pipenv and pip | CLI run | verified | Pipfile: 86 packages, 78 dev, note `Pipfile not read: not found`. Requirements: 1 record, note for 1 unpinned line |
| AC-3 PyPI checks | CLI run | verified | `requests` 2.19.0 got 5 OSV advisories with fix versions. The SBOM lists `pkg:pypi` URLs |
| NFR-081 fail closed | CLI run | verified | Exit 4 with `TOML line 2: multi-line strings are not supported` |
| NFR-080 stability | Test | verified | The full suite passed in a clean clone |
| NFR-082 isolation | Test | verified | `pypi-checks.test.mjs` AC-1 keeps npm and PyPI results apart |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
