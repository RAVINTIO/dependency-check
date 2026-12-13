---
title: "ADR 0027: npm lockfile forms"
summary: "How the npm adapter reads npm 6 lockfiles, npm-shrinkwrap.json, and classic yarn.lock files, and where their direct and dev flags come from."
status: "accepted"
component: "scanner"
version: "0.15.0"
---
# ADR-0027 - npm lockfile forms

**Feature:** 0000035-npm-lockfile-forms
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T14:19:35Z

## Context

The npm adapter reads `package-lock.json` versions 2 and 3 only. Roadmap row 0000035 named four more forms. Two of them, `pnpm-lock.yaml` and Yarn 2+ `yarn.lock`, are YAML. ADR-0002 bars a YAML library. npm 6 and classic yarn lockfiles hold no root entry. Without one, a direct dependency looks like a hoisted one. Classic yarn files hold no dev flag either.

## Decision

- **Split.** This row reads shrinkwrap, npm 6, and classic yarn. Row 0000052 takes pnpm and Yarn 2+, which need a YAML subset reader.
- **Names.** The npm adapter lists `package-lock.json`, `npm-shrinkwrap.json`, and `yarn.lock`. A folder with both npm lockfiles scans both.
- **npm 6.** The parser walks the nested `dependencies` tree. Depth counts the nesting. A `file:` version gives no record, but the packages nested under it scan. Any other version that is not a plain version fails the parse.
- **Yarn.** A line reader parses classic `yarn.lock`.
  - An alias takes the real name. A `link:`, `portal:`, `file:`, or `workspace:` entry gives no record, but its edges count for reach.
  - A key that mixes a folder range with another range fails the parse.
  - A runtime root whose range matches no specifier takes every version of its name. A dev root needs one match.
  - A sha1 in the `resolved` fragment becomes a `sha1-` integrity token when the entry has none.
  - A `__metadata:` block fails the parse with a reason that names Yarn 2+.
- **Manifest.** The adapter names a companion `package.json` for npm 6 and yarn lockfiles. The scan reads it from the lockfile's folder.
  - Direct names come from its four dependency fields, and the unused rule reads `dependencies`.
  - A yarn package reads dev when root dev dependencies reach it and runtime and optional dependencies do not.
- **Note.** A lockfile entry gains an optional `note`. It names a missing or unreadable manifest, or a Yarn workspace root. In both cases no Yarn package reads dev.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Ship all four forms in one row | One release, but a YAML reader doubles the parse risk | Rejected |
| Follow npm and drop `package-lock.json` beside a shrinkwrap | Matches npm, but hides a file the gate can't judge | Rejected |
| Mark every yarn package dev unless runtime dependencies reach it, with no manifest | Fewer full-weight warns, but fails open when the manifest is absent | Rejected |
| Read workspace manifests for a Yarn workspace root | Correct flags, but needs glob expansion over the tree | Deferred to backlog |
| Fail the parse when the manifest is missing | Fails closed, but hides every package from the checks | Rejected. The note keeps the packages checked |

## Consequences

- Repos on npm 6, shrinkwrap, or classic yarn get every npm check.
- npm 6 and yarn lockfiles cost one more contents call each.
- A Yarn workspace root weighs dev-only advisories at full weight until a later feature reads its manifests.
- A Yarn 2+ or pnpm repo still exits 4 until row 0000052 ships.
