---
title: "Story Map - 0000065-action-commit-lookup"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000065-action-commit-lookup

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read each action repo's refs once | US-111 | REQ-115 |
| Read | Pick the highest tag on the commit | US-111 | REQ-115 |
| Check | Compare a tag comment with the commit's tags | US-112 | REQ-116 |
| Report | Count mismatches and name a failed read | US-112 | REQ-116 |
| Check | Report a mismatch as a finding | none | gap: out of scope |

## Gaps

- A mismatch finding needs a check id and a contract change. The note counts mismatches.
