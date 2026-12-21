---
title: "Lockfile forms"
summary: "The npm, pnpm, and Yarn lockfile forms the scanner reads, and where each package's direct and dev flags come from."
---
# Lockfile forms

The npm adapter reads each form below, and every npm check runs on its packages. Others: [Python and PDM](python-lockfiles.md), [Go](go-modules.md), [crates.io](rust-crates.md), [Ruby](ruby-gems.md), [PHP](php-packages.md), [NuGet](dotnet-packages.md), [Gradle](java-gradle.md), [Maven](java-maven.md), [Swift](swift-packages.md), [Dart](dart-packages.md), [Hex](elixir-packages.md), [Scala and sbt](scala-packages.md), [CRAN and Bioconductor](r-packages.md), [Hackage](haskell-packages.md), [C++](cpp-packages.md), and [GitHub Actions](github-actions.md). The `registry-identity` check compares the SHA-1 jar hash of each Maven and sbt package with Maven Central. It looks up each PyPI package on PyPI. The reputation check reads repo stars and forks for Go and Swift packages. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

## Forms

| File | Form | Direct flags | Dev flags |
|------|------|--------------|-----------|
| `package-lock.json` or `npm-shrinkwrap.json` | `lockfileVersion` 2 or 3 | The root and workspace entries | The lockfile |
| `package-lock.json` or `npm-shrinkwrap.json` | `lockfileVersion` 1, from npm 6 | The `package.json` beside it | The lockfile |
| `yarn.lock` | Yarn 1, with the `# yarn lockfile v1` header | The `package.json` beside it | Reach from `package.json` |
| `yarn.lock` | Yarn 2+, with `__metadata` version 4 to 10 | The `package.json` beside it | Reach from `package.json` |
| `pnpm-lock.yaml` | `lockfileVersion` 5.x, 6.x, 9.x, or 13.x | Every importer or project | Reach from every importer or project |

- If a folder holds both npm lockfiles, the scan reads both, though npm installs from the shrinkwrap alone.

## YAML lockfiles

An anchor, a tag, a block scalar, or a duplicate key makes a YAML lockfile unread. The reason names the line.

- A pnpm 9 file may open with an env document that pins pnpm itself. Its packages read as dev.
- A pnpm `link:`, `workspace:`, `runtime:`, or folder entry gives no record. A pnpm 11 `catalog:` value takes its version from the lockfile's catalogs.
- A Yarn 2+ workspace, folder, or patch entry gives no record. A patch entry leads to the package it patches.
- Yarn 2+ hashes its own zip archive, so the hash and registry checks give an `info` finding.

## npm 6 lockfiles

The parser walks the nested `dependencies` tree. Depth counts the nesting, as `node_modules` segments do in version 2.

- A `file:` version holds no plain version, so the entry gives no record. The packages nested under it still scan.
- A git version holds no plain version. The lockfile then reads as unread, and the reason names the entry.
- An `npm:` alias version gives the real package name.

## Yarn 1 lockfiles

- An alias such as `alias@npm:real@^1` gives the real name.
- A `link:`, `portal:`, `file:`, or `workspace:` entry is a local folder. It gives no record, but its dependencies still count for reach.
- A key that mixes a folder range with another range makes the lockfile unread.
- An entry with no `integrity` line may hold a sha1 in its tarball URL. The scan turns it into a `sha1-` hash.
- A git URL keeps its commit fragment and gets no hash.
- A line that fits no Yarn 1 rule makes the lockfile unread. The reason names the line.
- A field named `constructor` or `__proto__` is an ordinary field. The parser keeps fields in a map with no prototype.

## Flags from package.json

The scan reads the `package.json` in the lockfile's folder for npm 6 and Yarn lockfiles.

- A name in `dependencies`, `devDependencies`, `optionalDependencies`, or `peerDependencies` reads as direct.
- The unused-dependency check judges the `dependencies` names.
- A Yarn package reads as dev when root dev dependencies reach it and runtime dependencies don't. Optional and peer dependencies count as runtime.
- A Yarn package that no root reaches reads as not dev.
- A stale runtime range that matches no entry counts every version of that name as a root.

## Lockfile notes

The lockfile entry carries a `note` when the scan could not set every flag. The Markdown report prints it beside the lockfile.

| Note | Cause | Effect |
|------|-------|--------|
| `package.json not read: not found` | No `package.json` beside the lockfile | No package reads direct. No Yarn package reads dev |
| `package.json not read: {reason}` | The fetch fails, or the file is too large or not a JSON object | No package reads direct. No Yarn package reads dev |
| `{n} workspace manifests read` | The scan reads every member `package.json` that the `workspaces` globs match | Member names and dev flags count. Member packages give no record |
| `workspace manifests not read: dev flags unknown` | A member manifest fails to read, no glob matches, or over 500 match | No package reads dev |

A note never makes a lockfile unread. A package with no dev flag gets the full weight of each advisory.
