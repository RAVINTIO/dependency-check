---
title: "Story Map - 0000092-pypi-registry-identity"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000092-pypi-registry-identity

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the PyPI project JSON of each PyPI record | US-148 | REQ-152 |
| Judge | Block on a missing project or version | US-148 | REQ-152 |
| Judge | Warn on a young version or project | US-149 | REQ-153 |
| Read | Read the index URL of a `requirements.txt` | none | gap: out of scope |

## Gaps

- Index URLs: no parser reads them today, and the brief leaves them out. Gap: out of scope.
