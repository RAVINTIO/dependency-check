---
title: "Story Map - 0000080-maven-central-checksums"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000080-maven-central-checksums

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Hash | Hash each cached jar with SHA-1 beside SHA-256 | US-138 | REQ-141 |
| Read | Read the Maven Central checksum file of each hashed record | US-137 | REQ-142 |
| Judge | Block on a SHA-1 that differs from Maven Central | US-137 | REQ-142 |
| Read | Fetch jars that no build cached | none | gap: out of scope |

## Gaps

- SHA-1 jar hashes: the brief implies them, as Maven Central serves SHA-1 only. Gap: added as US-138.
- Uncached jars: ADR-0065 rejected a second resolver goal. Gap: out of scope.
