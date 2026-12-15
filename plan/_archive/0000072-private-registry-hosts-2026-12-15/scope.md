---
title: "Scope - private-registry-hosts"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.52.0"
---
# Scope - private-registry-hosts

**Feature:** 0000072-private-registry-hosts
**Version:** 0.52.0

## In Scope
- Private hosts in `pubspec.lock` and private repos in `mix.lock`.

## Out of Scope
- Reads from the private registry itself.
- OSV queries, which match advisories by name.
- An availability target for a local CLI.

## Deferred
- None.
