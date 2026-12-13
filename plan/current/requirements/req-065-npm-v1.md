---
title: "Requirement: REQ-065 - npm v1"
summary: "An npm 6 lockfile parses from its nested dependencies tree, with direct flags from package.json."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-065 - npm v1

**Feature:** 0000035-npm-lockfile-forms
**Source:** US-061
**Priority:** must-have

## User Story

As a repo owner, I see an npm 6 lockfile scanned, with direct flags from `package.json`.

## Functional Requirements
- A lockfile with `lockfileVersion` 1 parses from its `dependencies` map, which may nest.
- Each entry yields a package with `path` `node_modules/a/node_modules/b`, its depth, `version`, `resolved`, `integrity`, `dev`, and `bundled` as `inBundle`.
- Copies of one name and version merge with the 0.14.0 rules.
- A `file:` version skips the entry. Any other version that is not a plain version fails the parse and names the entry.
- With a manifest, a depth 1 package reads direct when the manifest declares its name. `rootDependencies` takes the manifest `dependencies`.
- With no manifest, no package reads direct, and `rootDependencies` is empty.

## Acceptance Criteria
- [ ] AC-1: Tree
  - Given a v1 lockfile with a nested copy and a dev entry
  - When it parses
  - Then each package has its path, depth, and dev flag
- [ ] AC-2: Direct
  - Given a manifest that declares `ms`
  - When the v1 lockfile parses with it
  - Then the top-level `ms` reads direct, and a nested `ms` of another version does not
- [ ] AC-3: Odd versions
  - Given a `file:` entry and a git entry
  - When each lockfile parses
  - Then the `file:` entry is absent, and the git entry fails the parse with its name

## Dependencies
- REQ-067 for the manifest read.
