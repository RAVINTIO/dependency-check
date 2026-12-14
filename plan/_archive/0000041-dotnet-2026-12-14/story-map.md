---
title: "Story Map - 0000041-dotnet"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000041-dotnet

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `packages.lock.json` files in any folder | US-080 | REQ-084 |
| Read | Read packages across framework keys with direct flags | US-080 | REQ-084 |
| Read | Read `contentHash` as a SHA-512 hash | US-080 | REQ-084 |
| Judge | Look up NuGet advisories in OSV | US-081 | REQ-085 |
| Report | Write `pkg:nuget` SBOM entries | US-081 | REQ-085 |
| Read | Resolve `.csproj` ranges with no lockfile | none | gap: out of scope |

## Gaps

- `.csproj` with no lockfile: it holds ranges, and resolving them needs the NuGet resolver.
- Deprecated packages and maintenance: they need a NuGet registry client. Backlog entry.
