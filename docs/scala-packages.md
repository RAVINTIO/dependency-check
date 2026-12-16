---
title: "Scala packages"
summary: "The Scala lockfile the scanner reads, which packages it records, and which checks run."
---
# Scala packages

The Maven adapter reads each `build.sbt.lock` file. [ADR-0042](adr/0042-sbt-lockfile.md) records the design.

sbt has no lockfile of its own. The `sbt-dependency-lock` plugin writes `build.sbt.lock` when you run `sbt dependencyLockWrite`.

## The sbt resolver

With `--sbt`, the scanner runs `sbt -batch "export Runtime/fullClasspath"` in each root `build.sbt` folder ([ADR-0063](adr/0063-sbt-resolver.md)). In GitHub mode it runs sbt on the repo archive, as `--maven` does.

sbt runs build code and plugins from the repo. Pass `--sbt` only for repos you trust.

- Each jar in the Coursier `/maven2/` cache layout gives one Maven record. A jar outside that layout gives none.
- Records hold runtime modules only, with no direct flag. A note on the entry says so.
- Each record takes the SHA-256 and SHA-1 of its cached jar ([ADR-0065](adr/0065-resolved-tree-hashes.md)).
- The `registry-identity` check compares each SHA-1 with the Maven Central checksum file and blocks on a difference ([ADR-0075](adr/0075-maven-central-checksums.md)).
- A `build.sbt` beside `build.sbt.lock` gives no entry, so the lock wins.
- A `build.sbt` under a folder with its own `build.sbt` gives no entry, as the root build resolves it.
- Without `--sbt`, a root `build.sbt` skips with the reason "build.sbt needs the sbt resolver: pass --sbt to run it".
- A missing `sbt` program, a failed run, or a run past 600 seconds skips the file with the cause.

## Records

- Each dependency gives one Maven record, named `org:name`, such as `org.typelevel:cats-core_2.13`.
- A dependency counts as dev when each of its configurations starts with `test`.
- A record takes the first `sha1:` artifact hash as its integrity.
- No package counts as direct, as the file marks none as direct. The report notes this on the lockfile entry.
- Text that is not JSON, or a `lockVersion` other than 1, makes the lockfile unread.

## Checks

Scala packages carry the `maven` ecosystem id, so every check that serves Maven packages serves them:

- `known-vulnerability`, with OSV ecosystem `Maven`.
- `integrity-missing`, which accepts the SHA-1 and SHA-256 hashes.
- `licence` and `maintenance-health`, from deps.dev.
- A `pkg:maven` component in the SBOM, such as `pkg:maven/org.typelevel/cats-core_2.13@2.10.0`.

See [Maven](java-maven.md) for the resolver that reads a `pom.xml` project.
