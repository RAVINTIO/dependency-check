---
title: "Story Map - 0000037-go"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000037-go

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `go.mod` files in any folder | US-072 | REQ-076 |
| Read | Read `require` and `replace` lines with direct flags | US-072 | REQ-076 |
| Read | Read `h1:` hashes from `go.sum` | US-072 | REQ-076 |
| Read | Add a `stdlib` record for the toolchain | US-073 | REQ-077 |
| Judge | Look up Go advisories in OSV | US-073 | REQ-077 |
| Report | Write `pkg:golang` SBOM entries | US-073 | REQ-077 |
| Judge | Licence and maintenance checks for Go | none | gap: out of scope |
| Read | Read `go.work` and `vendor/modules.txt` | none | gap: out of scope |

## Gaps

- Go licence and maintenance checks: they need a registry client. Backlog entry.
- `go.work` and vendor files: each module's `go.mod` already scans.
