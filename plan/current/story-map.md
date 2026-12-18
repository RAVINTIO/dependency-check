---
title: "Story Map - 0000088-live-fixture-verification"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000088-live-fixture-verification

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Record | Read live Go bodies from deps.dev | US-146 | REQ-150 |
| Replay | Run the bodies through the Go client offline | US-146 | REQ-150 |
| Record | Read live Swift repos from GitHub | none | gap: closed with a reason |

## Gaps

- Swift: `api.github.com` answers 403 from this session. Gap: closed with a reason.
