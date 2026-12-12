---
title: "Story Map - 0000002-known-vulnerabilities"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000002-known-vulnerabilities

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Look up | Send each repo's package versions to OSV in batches | US-005 | REQ-005 |
| Look up | Fetch each advisory record once per run | US-005 | REQ-005 |
| Judge | Turn each advisory into a finding with a severity-based decision | US-006 | REQ-006 |
| Judge | Find the lowest fixed version above the current one | US-006 | REQ-006 |
| Judge | Warn when OSV data is unavailable | US-006 | REQ-006 |
| Report | Carry the advisory id, aliases, severity, and fix in both reports | US-007 | REQ-007 |
| Report | Weight advisories by EPSS and the KEV list | none | gap: out of scope |

## Gaps

- Weight advisories by EPSS and the KEV list: roadmap row 3 covers it.
