---
title: "Story Map - 0000050-haskell"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000050-haskell

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `cabal.project.freeze` and `stack.yaml.lock` files in any folder | US-098 | REQ-102 |
| Read | Read version pins and Stack Hackage and git entries | US-098 | REQ-102 |
| Judge | Look up Hackage advisories in OSV and report the hash state | US-099 | REQ-103 |
| Report | Write `pkg:hackage` SBOM entries | US-099 | REQ-103 |
| Read | Read Stackage snapshot packages | none | gap: out of scope |

## Gaps

- Snapshot packages: `stack.yaml.lock` names the snapshot by URL only. A backlog entry covers a snapshot read.
