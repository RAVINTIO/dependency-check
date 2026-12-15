---
title: "Story Map - 0000069-stackage-snapshot-read"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000069-stackage-snapshot-read

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read direct names from `package.yaml` | US-103 | REQ-107 |
| Fetch | Fetch and verify the pinned snapshot | US-104 | REQ-108 |
| Read | Look up each direct name in the snapshot | US-103 | REQ-107 |
| Read | Read transitive snapshot packages | none | gap: out of scope |

## Gaps

- Transitive packages: no Stack file lists them, so no read can find them.
