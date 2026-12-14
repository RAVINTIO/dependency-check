---
title: "Story Map - 0000047-elixir"
summary: "The backbone of activities and steps, with the requirement that covers each step."
---
# Story Map - 0000047-elixir

## Backbone

| Activity | Step | Story | Requirement |
|----------|------|-------|-------------|
| Find | Find `mix.lock` files in any folder | US-092 | REQ-096 |
| Read | Read Hex and git entries under their package names | US-092 | REQ-096 |
| Judge | Look up Hex advisories in OSV and check hashes | US-093 | REQ-097 |
| Report | Write `pkg:hex` SBOM entries | US-093 | REQ-097 |
| Read | Read direct flags from `mix.exs` | none | gap: out of scope |

## Gaps

- Direct flags: `mix.exs` is Elixir code, which the scanner does not run.
