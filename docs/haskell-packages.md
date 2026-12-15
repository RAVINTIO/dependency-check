---
title: "Haskell packages"
summary: "The Haskell lockfiles the scanner reads, which packages they record, and which checks run."
---
# Haskell packages

The Hackage adapter reads each `cabal.project.freeze` and `stack.yaml.lock` file. [ADR-0044](adr/0044-hackage-adapter.md) records the design. [ADR-0047](adr/0047-stackage-snapshot-read.md) records the snapshot read.

Cabal projects write the freeze file with `cabal freeze`. Stack writes its lockfile on each build. The scanner finds no Haskell packages in a repo without either file.

## Records

- Each `==` pin in the freeze file's `constraints` field gives one record, such as `any.aeson ==2.0.0.0`.
- Flag items, such as `aeson -ordered-keymap`, and `installed` items give no record.
- Each Hackage entry in the Stack `packages` list gives one record.
- Each git entry in the Stack list gives one record. It resolves to its repo URL and commit.
- For a Stack lockfile, the scan reads `package.yaml` beside it. Each name in a `dependencies` field reads direct. Names under `tests` or `benchmarks` read dev.
- A direct name takes its extra-dep version, or else its version in the Stackage snapshot that the lockfile pins.
- The scan fetches that snapshot from the Stackage snapshot repo only. It must match the pinned size and SHA-256, or it gives no record. The same reader fetches vcpkg baselines ([ADR-0050](adr/0050-vcpkg-baseline-versions.md)).
- Names outside both, such as `base`, give no record. Transitive snapshot packages stay unread. The lockfile entry note says so.
- A freeze file marks no package as direct or dev.
- A freeze item in another form, or a Stack file with no `packages` list, makes the lockfile unread.

## Checks

These checks and outputs serve Haskell packages:

- `known-vulnerability`, with OSV ecosystem `Hackage`.
- `integrity-missing`, which gives each record a 0-point `info` finding. Neither file pins a package archive hash.
- `licence` and `maintenance-health`, which read the cabal file of the version from Hackage. The checks map Cabal licence names to SPDX, so `BSD3` reads as `BSD-3-Clause`. A version that Hackage lists as deprecated warns. The first GitHub link in `homepage` or `bug-reports` feeds the Scorecard read ([ADR-0069](adr/0069-hackage-registry-checks.md)).
- A `pkg:hackage` component in the SBOM, such as `pkg:hackage/aeson@2.0.0.0`.

A git record gets no licence or maintenance finding. These checks serve npm only:

- registry
- reputation
- source
