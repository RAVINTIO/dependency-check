---
title: "Haskell packages"
summary: "The Haskell lockfiles the scanner reads, which packages they record, and which checks run."
---
# Haskell packages

The Hackage adapter reads each `cabal.project.freeze` and `stack.yaml.lock` file. [ADR-0044](adr/0044-hackage-adapter.md) records the design.

Cabal projects write the freeze file with `cabal freeze`. Stack writes its lockfile on each build. The scanner finds no Haskell packages in a repo without one of them.

## Records

- Each `==` pin in the freeze file's `constraints` field gives one record, such as `any.aeson ==2.0.0.0`.
- Flag items, such as `aeson -ordered-keymap`, and `installed` items give no record.
- Each Hackage entry in the Stack `packages` list gives one record.
- Each git entry in the Stack list gives one record. It resolves to its repo URL and commit.
- The Stack resolver snapshot stays unread, so its packages give no record. The report notes this on the lockfile entry.
- Neither file marks a package as direct or dev, so no record counts as either.
- A freeze item in another form, or a Stack file with no `packages` list, makes the lockfile unread.

## Checks

These checks and outputs serve Haskell packages:

- `known-vulnerability`, with OSV ecosystem `Hackage`.
- `integrity-missing`, which gives each record a 0-point `info` finding. Neither file pins a package archive hash.
- A `pkg:hackage` component in the SBOM, such as `pkg:hackage/aeson@2.0.0.0`.

These checks serve npm only:

- registry
- licence
- maintenance
- reputation
- source
