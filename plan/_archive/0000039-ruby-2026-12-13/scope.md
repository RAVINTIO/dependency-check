---
title: "Scope - ruby"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.21.0"
---
# Scope - ruby

**Feature:** 0000039-ruby
**Version:** 0.21.0

## In Scope
- `Gemfile.lock` with `GEM`, `GIT`, `PATH`, and `CHECKSUMS` sections.
- OSV advisories, hash findings, and SBOM entries for gems.

## Out of Scope
- Dev and test groups, `gems.locked`, and yanked gem detection.
- An availability target for a local CLI.

## Deferred
- Licence, maintenance, and yanked checks for Ruby. They block nothing in this row.
