---
title: "Story Map - 0000004-registry-identity"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000004-registry-identity

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Fetch each package name once per run with a cap | US-026 | REQ-025 |
| Look up | Skip entries from git, local paths, bundles, and other hosts | US-027 | REQ-026 |
| Judge | Block a missing package or version | US-027 | REQ-026 |
| Judge | Block a hash or tarball URL that differs | US-027 | REQ-026 |
| Judge | Warn on a brand-new version or package | US-028 | REQ-027 |
| Report | Wire the check into every scan | US-026 | REQ-028 |
| Judge | Flag a name close to a popular package | none | gap: out of scope |

## Gaps

- Flag a name close to a popular package: roadmap row 10 covers it.
