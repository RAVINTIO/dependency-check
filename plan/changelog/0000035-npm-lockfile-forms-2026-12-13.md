# Changelog (0000035-npm-lockfile-forms, 13 Dec 2026)

**Feature:** npm lockfile forms
**Version:** 0.15.0
**PR:** [#21](https://github.com/RAVINTIO/dependency-check/pull/21). The north-star skill sets the link in its post-merge commit

## What changed

- The npm adapter reads `npm-shrinkwrap.json` and Yarn 1 `yarn.lock` files beside `package-lock.json`.
- npm 6 lockfiles, `lockfileVersion` 1, parse from their nested `dependencies` tree.
- The scan reads the `package.json` beside an npm 6 or Yarn 1 lockfile for direct flags, and Yarn dev flags by reach.
- A lockfile entry gains an optional `note` when the scan could not set every flag. The data contract moves to 1.6.0.
- A Yarn 2+ lockfile reads as unread with a reason that names the format.
- `docs/lockfile-forms.md` lists the forms and their flag rules. ADR-0027 records the design.

## Why

Repos on npm 6, shrinkwrap, or Yarn 1 went unscanned, and a `yarn.lock` was not even found. Now every npm check runs on their packages.

## Deviations

- P0 split the row. pnpm and Yarn 2+ need a YAML reader, so row 0000052 takes them.
- Yarn workspace manifests moved to backlog 0000053. A workspace root gets a note and no dev flags.
- The P2 review found 8 defects. Each now has a test and a fix.
  - Four crafted-yarn paths could mark a runtime package dev, or hide a package.
  - A v1 `file:` entry hid its nested packages, which now scan.
  - `lockfileVersion` 1.0 skipped the manifest, and a companion note blamed the lockfile.
- The test impact scan missed two search-skip counts. Each failed search now records 3 skips, one per lockfile name.

## Validation results

- Clean-clone `npm test`: 1281 passed, 0 failed.
- Live scans of the real `yarnpkg/yarn` and npm 6 `npm/cli` lockfiles read 1061 and 834 packages. Direct counts match each `package.json`.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live GitHub contents call, as the session proxy refuses GitHub repo reads.

## Skipped phases

None
