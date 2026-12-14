---
title: "Story Map - 0000044-swift"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000044-swift

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `Package.resolved` files in any folder | US-086 | REQ-090 |
| Read | Read pins named by repo URL | US-086 | REQ-090 |
| Judge | Look up SwiftURL advisories in OSV | US-087 | REQ-091 |
| Report | Write `pkg:swift` SBOM entries | US-087 | REQ-091 |
| Read | Read direct flags from `Package.swift` | none | gap: out of scope |

## Gaps

- Direct flags: `Package.swift` is Swift code, which the scanner does not run.
