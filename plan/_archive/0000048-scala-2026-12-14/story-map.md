---
title: "Story Map - 0000048-scala"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000048-scala

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `build.sbt.lock` files in any folder | US-094 | REQ-098 |
| Read | Read resolved modules as Maven packages with dev flags | US-094 | REQ-098 |
| Judge | Look up Maven advisories in OSV and check SHA-1 hashes | US-095 | REQ-099 |
| Report | Write `pkg:maven` SBOM entries | US-095 | REQ-099 |
| Read | Resolve sbt repos without the plugin | none | gap: out of scope |

## Gaps

- sbt resolver: this session has no `sbt` program to test one. A backlog entry covers it.
