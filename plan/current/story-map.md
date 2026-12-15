---
title: "Story Map - 0000062-maven-github-mode"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000062-maven-github-mode

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Fetch the repo archive once | US-113 | REQ-117 |
| Read | Extract it into a scratch folder | US-114 | REQ-118 |
| Resolve | Run the resolver in the pom folder | US-113 | REQ-117 |
| Clean | Remove the scratch folder | US-114 | REQ-118 |
| Resolve | Run Maven in a sandbox | none | gap: out of scope |

## Gaps

- Sandbox: no portable sandbox exists in Node with no dependency. The flag's warning stands.
