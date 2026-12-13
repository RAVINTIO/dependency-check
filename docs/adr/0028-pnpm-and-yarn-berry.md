---
title: "ADR 0028: pnpm and Yarn 2+ lockfiles"
summary: "How the npm adapter reads pnpm-lock.yaml and Yarn 2+ yarn.lock files through a YAML subset reader, and how their hashes score."
status: "accepted"
component: "scanner"
version: "0.16.0"
---
# ADR-0028 - pnpm and Yarn 2+ lockfiles

**Feature:** 0000052-pnpm-yarn-berry
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T14:45:40Z

## Context

Row 0000035 left `pnpm-lock.yaml` unfound and Yarn 2+ `yarn.lock` unread (ADR-0027). Both are YAML, and ADR-0002 bars a YAML library. A pnpm lockfile lists every workspace as an importer. A Yarn 2+ lockfile holds a checksum of Yarn's zip archive, not an npm integrity hash. Neither lockfile names a registry for a default-registry package.

## Decision

- **YAML.** A subset reader returns plain data per document.
  - It reads block maps and lists, one-line flow nodes, and quoted or plain scalars. Every scalar stays a string.
  - It refuses anchors, aliases, tags, block scalars, `?` keys, tab indents, and duplicate keys, by line. Flow nesting stops at 32. A document that is one flow node over many lines reads whole, as pnpm 11 writes it.
- **pnpm.** The npm adapter lists `pnpm-lock.yaml`. Versions 5.x, 6.x, and 9.x parse. Any other version fails the parse.
  - Direct and dev flags come from the importers. The scan reads no `package.json`.
  - A pnpm 9 env document scans, and its packages read dev.
  - A `directory` resolution or a `link:` version gives no record. A `link:` edge leads to its importer.
  - `resolved` takes a tarball URL or a git URL. Otherwise it stays null, and registry identity skips the package.
- **Yarn 2+.** `__metadata` versions 4 to 10 parse through the ADR-0027 graph rules.
  - A workspace, link, portal, or file resolution gives no record. A patch resolution leads to its inner descriptor.
  - `resolved` holds the resolution text. Integrity stays null.
- **Hash.** `unhashedSource` names `Yarn 2+` for a resolution in `name@protocol:` form. Both hash checks give a 0-point info finding, as ADR-0012 sets for git sources.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Vendor a full YAML parser | Wider YAML, but 3000+ lines of code the scan does not need | Rejected |
| Convert JSON-like YAML with a regex | Short, but fails on block lists and multiple documents | Rejected |
| Read `package.json` beside `pnpm-lock.yaml` | Matches Yarn, but the importers already hold every flag | Rejected |
| Skip the pnpm 9 env document | Fewer packages, but hides the pnpm binary a build runs | Rejected |
| Build an npm registry URL for a pnpm package | Restores registry identity, but guesses a registry the lockfile does not name | Rejected |
| Keep a 20-point warn for a Yarn 2+ package | Strict, but flags every Berry package for a hash Yarn never writes | Rejected |

## Consequences

- pnpm and Yarn 2+ repos get every npm check, and no longer exit 4.
- pnpm and Yarn 2+ packages get no registry identity check unless the lockfile holds a tarball URL.
- A lockfile with YAML outside the subset exits 4 with the line named.
