---
title: "Story Map - 0000045-dart"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000045-dart

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `pubspec.lock` files in any folder | US-088 | REQ-092 |
| Read | Read hosted and git packages with direct and dev flags | US-088 | REQ-092 |
| Judge | Look up Pub advisories in OSV and check hashes | US-089 | REQ-093 |
| Report | Write `pkg:pub` SBOM entries | US-089 | REQ-093 |
| Read | Read SDK packages from the Flutter SDK | none | gap: out of scope |

## Gaps

- SDK packages: the Flutter SDK ships them, and pub records no version for them.
