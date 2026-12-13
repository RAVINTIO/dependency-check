---
title: "Story Map - 0000036-python"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000036-python

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find Python lockfiles in any folder | US-069 | REQ-073 |
| Read | Read `uv.lock` with flags from workspace members | US-069 | REQ-073 |
| Read | Read `poetry.lock` with flags from `pyproject.toml` | US-069 | REQ-073 |
| Read | Read `Pipfile.lock` with flags from `Pipfile` | US-070 | REQ-074 |
| Read | Read pinned `requirements.txt` lines | US-070 | REQ-074 |
| Judge | Look up PyPI advisories in OSV | US-071 | REQ-075 |
| Judge | Warn on a Python package with no hash | US-071 | REQ-075 |
| Report | Write `pkg:pypi` SBOM entries with hashes | US-071 | REQ-075 |
| Judge | Licence, maintenance, and registry checks for PyPI | none | gap: out of scope |
| Read | Read `pdm.lock` and `pylock.toml` | none | gap: out of scope |

## Gaps

- PyPI licence, maintenance, and registry checks: they need a PyPI JSON client. Backlog entry.
- `pdm.lock` and `pylock.toml`: no discovery sample uses them. Backlog entry.
