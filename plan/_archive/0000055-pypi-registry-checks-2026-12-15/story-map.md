---
title: "Story Map - 0000055-pypi-registry-checks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000055-pypi-registry-checks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read `pdm.lock` and `pylock.toml` | US-116 | REQ-120 |
| Look up | Read the PyPI JSON for each version | US-115 | REQ-119 |
| Judge | Give licence and maintenance findings | US-115 | REQ-119 |
| Judge | Judge PyPI publisher reputation | none | gap: out of scope |

## Gaps

- Reputation: the reputation check reads the npm search API, and PyPI offers no such API.
