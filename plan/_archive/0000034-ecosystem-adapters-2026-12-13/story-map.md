---
title: "Story Map - 0000034-ecosystem-adapters"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000034-ecosystem-adapters

> Each row is one step under an activity. The Requirement cell names a requirement or a gap.

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | List the files of each repo, or walk the local folder | US-056 | REQ-061 |
| Find | Match lockfile names through the adapter registry | US-059 | REQ-060 |
| Read | Parse each lockfile with its adapter | US-059 | REQ-060 |
| Read | Mark workspace dependencies as direct | US-057 | REQ-062 |
| Judge | Run each check on the ecosystems it lists | US-059 | REQ-060 |
| Report | List each lockfile with its path and status | US-056 | REQ-061 |
| Gate | Exit 4 when a found lockfile goes unread | US-058 | REQ-063 |
| Find | Limit the search to some folders | none | gap: out of scope |

## Gaps

- A folder filter: the brief neither states nor implies one. Each package names its lockfile, so a reader can filter the report.
