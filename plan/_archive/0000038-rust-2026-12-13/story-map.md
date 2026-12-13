---
title: "Story Map - 0000038-rust"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000038-rust

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `Cargo.lock` files in any folder | US-074 | REQ-078 |
| Read | Read crates with direct flags from workspace members | US-074 | REQ-078 |
| Read | Read checksums as crate hashes | US-074 | REQ-078 |
| Judge | Look up crates.io advisories in OSV | US-075 | REQ-079 |
| Report | Write `pkg:cargo` SBOM entries | US-075 | REQ-079 |
| Read | Read dev and build flags from `Cargo.toml` | none | gap: out of scope |
| Judge | Detect yanked crates | none | gap: out of scope |

## Gaps

- Dev and build flags: each member's `Cargo.toml` would need a read. Runtime is the strict side.
- Yanked crates, licences, and maintenance: they need a registry client. Backlog entry.
