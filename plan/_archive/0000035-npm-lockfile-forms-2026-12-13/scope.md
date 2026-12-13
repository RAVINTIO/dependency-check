---
title: "Scope - npm-lockfile-forms"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.15.0"
---
# Scope - npm-lockfile-forms

**Feature:** 0000035-npm-lockfile-forms
**Version:** 0.15.0

## In Scope
- `npm-shrinkwrap.json` in versions 1 to 3, read as `package-lock.json` is.
- npm 6 lockfiles, `lockfileVersion` 1, in either npm file name.
- Classic `yarn.lock` files, with aliases, folder entries, and sha1-only hashes.
- A read of the `package.json` beside an npm 6 lockfile or a `yarn.lock`.
- An optional `note` on a lockfile entry when direct or dev flags are incomplete.
- An unread reason for a Yarn 2+ lockfile that names the format.

## Out of Scope
- `pnpm-lock.yaml` and Yarn 2+ lockfiles. Row 0000052 adds them.
- Other ecosystems. Rows 0000036 to 0000051 add them.
- npm's rule that a shrinkwrap hides `package-lock.json`. Both scan.
- State between scans.
- An availability target for a local CLI.

## Deferred
- Yarn workspace manifests. Until a feature reads them, a Yarn workspace root marks no package dev, and its workspace dependencies never read direct.
