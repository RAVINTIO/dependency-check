---
title: "Story Map - 0000077-packagist-nuget-reputation"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000077-packagist-nuget-reputation

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Read | Read the registry data of each Composer and NuGet package | US-134 | REQ-138 |
| Judge | Compare the lockfile with the registry | US-134 | REQ-138 |
| Judge | Weigh young Packagist packages by downloads and dependents | US-134 | REQ-138 |
| Judge | Weigh NuGet downloads over time | none | gap: out of scope |

## Gaps

- NuGet reputation: NuGet serves total downloads only, so no rule has input.
