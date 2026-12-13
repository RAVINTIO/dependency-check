---
title: "Requirement: REQ-066 - yarn classic"
summary: "A classic yarn.lock parses into npm packages, with real alias names, sha1 hashes, and dev flags by reachability."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-066 - yarn classic

**Feature:** 0000035-npm-lockfile-forms
**Source:** US-062
**Priority:** must-have

## User Story

As a repo owner, I see a classic `yarn.lock` scanned, with direct and dev flags from `package.json`.

## Functional Requirements
- The reader takes comment lines, blank lines, entry keys at indent 0, fields at indent 2, and dependency lines at indent 4.
- An entry key lists one or more specifiers, split on `, `, each bare or in double quotes.
- A specifier `name@range` splits at the last `@` after the first character. A range `npm:real@range` gives the real name.
- A `link:`, `portal:`, `file:`, or `workspace:` range skips the entry.
- `resolved` drops its `#` fragment. With no `integrity` and a 40-hex fragment, integrity reads `sha1-{base64}`.
- One package per name and version. `path` holds the entry's first specifier.
- With a manifest, direct names come from its four dependency fields, and depth reads 1 for direct and 2 otherwise.
- With a manifest and no `workspaces`, a package reads dev when `devDependencies` reach it and `dependencies` and `optionalDependencies` do not.
- A `__metadata:` line at indent 0 fails the parse with `Yarn 2+ lockfile is not supported yet`.
- A line that fits no rule fails the parse and names its line number.

## Acceptance Criteria
- [ ] AC-1: Entries
  - Given a lockfile with a multi-specifier key, an alias, a `link:` entry, and a sha1-only entry
  - When it parses
  - Then the packages carry real names, the link entry is absent, and the sha1 entry has a `sha1-` integrity
- [ ] AC-2: Dev reach
  - Given a manifest with `a` in `dependencies` and `b` in `devDependencies`, where both need `c`, and `b` alone needs `d`
  - When it parses
  - Then `a` and `c` read not dev, and `b` and `d` read dev
- [ ] AC-3: Berry
  - Given a lockfile with a `__metadata:` block
  - When it parses
  - Then the parse fails with the Yarn 2+ reason

## Dependencies
- REQ-067 for the manifest read.
