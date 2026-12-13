---
title: "Story Map - 0000039-ruby"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000039-ruby

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `Gemfile.lock` files in any folder | US-076 | REQ-080 |
| Read | Read gems with direct flags from `DEPENDENCIES` | US-076 | REQ-080 |
| Read | Read `CHECKSUMS` as gem hashes | US-076 | REQ-080 |
| Judge | Look up RubyGems advisories in OSV | US-077 | REQ-081 |
| Report | Write `pkg:gem` SBOM entries | US-077 | REQ-081 |
| Read | Read dev and test groups from `Gemfile` | none | gap: out of scope |
| Judge | Detect yanked gems | none | gap: out of scope |

## Gaps

- Dev and test groups: the `Gemfile` is Ruby code, which the scanner does not run. Runtime is the strict side.
- Yanked gems, licences, and maintenance: they need a registry client. Backlog entry.
