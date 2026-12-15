---
title: "ADR 0066: Private registry hosts"
summary: "How Dart and Elixir entries from a private registry skip the public lookups."
status: "proposed"
component: "scanner"
version: "0.52.0"
---
# ADR-0066 - Private registry hosts

**Feature:** 0000072-private-registry-hosts
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T23:01:52Z

## Context

ADR-0061 and ADR-0062 read release data from pub.dev and hex.pm by name. A package from a private registry can share a name with a public one. The scanner then gives it the public package's licence and maintenance data.

## Decision

- The pub parser sets `resolved` to the archive URL for a hosted entry from a host other than pub.dev or pub.dartlang.org.
- The Mix parser sets `resolved` to `hex:{repo}/{name}@{version}` for a Hex entry from a repo other than `hexpm`.
- The pub and Hex clients send no request for a record with a `resolved` value, as for git entries.
- The glossary gains the term "private registry".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Add a new `registry` field to each record | A data contract change for one boolean | Rejected |
| Read the private registry | Needs credentials the scanner never holds | Rejected |
| Skip OSV for private entries | Hides advisories a same-name attack would match | Rejected |

## Consequences

- A private entry gets no licence or maintenance finding.
- OSV still matches a private name against public advisories.
