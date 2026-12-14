---
title: "Scala packages"
summary: "The Scala lockfile the scanner reads, which packages it records, and which checks run."
---
# Scala packages

The Maven adapter reads each `build.sbt.lock` file. [ADR-0042](adr/0042-sbt-lockfile.md) records the design.

sbt has no lockfile of its own. The `sbt-dependency-lock` plugin writes `build.sbt.lock` when you run `sbt dependencyLockWrite`. The scanner finds no Scala packages in an sbt repo without the plugin.

## Records

- Each dependency gives one Maven record, named `org:name`, such as `org.typelevel:cats-core_2.13`.
- A dependency counts as dev when each of its configurations starts with `test`.
- A record takes the first `sha1:` artifact hash as its integrity.
- No package counts as direct, as the file marks none as direct. The report notes this on the lockfile entry.
- Text that is not JSON, or a `lockVersion` other than 1, makes the lockfile unread.

## Checks

Scala packages carry the `maven` ecosystem id, so every check that serves Maven packages serves them:

- `known-vulnerability`, with OSV ecosystem `Maven`.
- `integrity-missing`, which accepts the SHA-1 hash.
- A `pkg:maven` component in the SBOM, such as `pkg:maven/org.typelevel/cats-core_2.13@2.10.0`.

See [Maven](java-maven.md) for the resolver that reads a `pom.xml` project.
