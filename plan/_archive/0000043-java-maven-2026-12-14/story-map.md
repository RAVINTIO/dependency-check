---
title: "Story Map - 0000043-java-maven"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000043-java-maven

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find root `pom.xml` files in any folder | US-084 | REQ-088 |
| Resolve | Run the resolver with `--maven` | US-084 | REQ-088 |
| Read | Read the tree with direct and dev flags | US-084 | REQ-088 |
| Report | Skip each unresolved root `pom.xml` with a reason | US-085 | REQ-089 |
| Resolve | Resolve a GitHub repo through a clone | none | gap: out of scope |

## Gaps

- GitHub-mode resolution: it needs a clone and runs repo code on the scan host. Backlog entry.
