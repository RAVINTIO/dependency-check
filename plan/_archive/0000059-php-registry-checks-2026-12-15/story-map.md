---
title: "Story Map - 0000059-php-registry-checks"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000059-php-registry-checks

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Judge | Judge the lockfile licence | US-120 | REQ-124 |
| Look up | Read the Packagist file of each package | US-120 | REQ-124 |
| Judge | Give maintenance findings | US-120 | REQ-124 |
| Judge | Judge PHP package reputation | none | gap: out of scope |

## Gaps

- Reputation: the reputation check reads the npm search API only.
