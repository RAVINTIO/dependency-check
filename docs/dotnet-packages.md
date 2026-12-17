---
title: ".NET packages"
summary: "The .NET lockfile the scanner reads, how each package gets its flags and hash, and which checks run."
---
# .NET packages

The NuGet adapter reads each `packages.lock.json` file. [ADR-0035](adr/0035-dotnet-adapter.md) records the design.

A project writes this file only when it sets `RestorePackagesWithLockFile` to `true`. The scanner finds no .NET packages in a project without it.

## Records

- Each package name and version gives one record, whichever target frameworks list it.
- NuGet names ignore case, so `Serilog` and `serilog` give one record.
- A package with type `Direct` under any framework counts as direct.
- A `Project` entry names code in the repo. It gives no record.
- Every package counts as a runtime dependency, as the lockfile holds no dev flag.
- Invalid JSON, a missing `dependencies` map, or a version other than 1 or 2 makes the lockfile unread.

## Checks

These checks and outputs serve .NET packages:

- `known-vulnerability`, with OSV ecosystem `NuGet`. It matches advisory names without case.
- `integrity-missing`, which reads `contentHash` as a SHA-512 hash.
- A `pkg:nuget` component in the SBOM, with its SHA-512 hash.
- `licence` and `maintenance-health`, from the deps.dev version data. A deprecated package warns ([ADR-0058](adr/0058-dotnet-registry-checks.md)).
- `registry-identity`, which blocks a package whose `contentHash` differs from the NuGet catalog hash ([ADR-0071](adr/0071-packagist-nuget-reputation.md)).

NuGet and deps.dev serve no recent download or dependent data, so the reputation check skips NuGet packages. The NuGet search service serves all-time counts only ([ADR-0077](adr/0077-pypi-weekly-downloads.md)). The source checks serve npm only.
