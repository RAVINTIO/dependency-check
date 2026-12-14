---
title: "Story Map - 0000042-java-gradle"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000042-java-gradle

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `gradle.lockfile` files in any folder | US-082 | REQ-086 |
| Read | Read packages with dev flags from configurations | US-082 | REQ-086 |
| Judge | Look up Maven advisories in OSV | US-083 | REQ-087 |
| Report | Write `pkg:maven` SBOM entries | US-083 | REQ-087 |
| Read | Read direct flags from `build.gradle` | none | gap: out of scope |
| Read | Read hashes from `gradle/verification-metadata.xml` | none | gap: out of scope |

## Gaps

- Direct flags: `build.gradle` is Groovy or Kotlin code, which the scanner does not run.
- Verification metadata: it sits in a fixed folder, apart from each lockfile. Backlog entry.
