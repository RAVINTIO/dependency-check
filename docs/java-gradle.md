---
title: "Java with Gradle"
summary: "The Gradle lockfile the scanner reads, how each package gets its flags, and which checks run."
---
# Java with Gradle

The Maven adapter reads each `gradle.lockfile` file. [ADR-0036](adr/0036-gradle-adapter.md) records the design.

Gradle writes this file only when the build turns on `dependencyLocking`. The scanner finds no Gradle packages in a build without it.

## Records

- Each `group:artifact:version=configurations` line gives a record named `group:artifact`. Repeated versions merge into one.
- A line whose configurations all start with `test` counts as dev. Any other line counts as runtime.
- No package counts as direct, as the lockfile does not mark them. The report notes this on the lockfile entry.
- Comment lines and the `empty=` line give no record.
- A line the parser cannot read makes the file unread. The reason names the line.

## Checks

These checks and outputs serve Java packages:

- `known-vulnerability`, with OSV ecosystem `Maven`.
- `integrity-missing`, which warns on a package with no `sha256` in `gradle/verification-metadata.xml`. A missing file gives no note ([ADR-0059](adr/0059-java-registry-checks.md)).
- `licence` and `maintenance-health`, which read the deps.dev record of each version.
- A `pkg:maven/group/artifact@version` component in the SBOM.

The registry, reputation, and source checks serve npm only.
