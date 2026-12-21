---
title: "Java with Maven"
summary: "How the scanner resolves Maven projects, how each package gets its flags, and when it skips a pom.xml."
---
# Java with Maven

The Maven adapter resolves each root `pom.xml` with the Maven resolver. [ADR-0037](adr/0037-maven-resolver.md) records the design. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

## Resolver

A `pom.xml` can hold version ranges and imported BOMs, so only Maven itself gives the exact tree.

- Pass `--maven` to run the resolver. It needs `mvn` and Java on `PATH`.
- A GitHub-mode scan extracts the repo archive into a temporary folder and resolves there ([ADR-0052](adr/0052-maven-github-mode.md)). The scan removes the folder after the repo.
- The extract writes regular files only. An entry path that leaves the folder stops it, and each root `pom.xml` gets a skip.
- Maven can run build extensions from the scanned repo, on the scan host. Pass `--maven` only for repos you trust, in every mode.
- The scan runs the dependency plugin `tree` goal in each root folder. It stops a run after 600 seconds.
- A `pom.xml` with another `pom.xml` in a parent folder is a module. Its root project resolves it, so the root must list every module.
- A root `pom.xml` the scan does not resolve gets a skip with the reason, and the scan exits 4. That covers a scan without `--maven`, a failed archive read, and a failed run.

## Records

- Each package in the tree gives one record, named `group:artifact`. Module coordinates give none.
- A package at depth 1 counts as direct.
- A package counts as dev only when every tree line that names it has scope `test`.
- If Maven cannot find a package's POM, the tree lists that package without its own dependencies.

## Checks

The checks and outputs of [Java with Gradle](java-gradle.md) serve these packages too. A package whose jar sits in `~/.m2/repository` takes the SHA-256 and SHA-1 of that jar. `integrity-missing` warns on every other package ([ADR-0065](adr/0065-resolved-tree-hashes.md)).

The `registry-identity` check reads the Maven Central checksum file, `{artifact}-{version}.jar.sha1`, of each hashed package. A SHA-1 that differs blocks at 100 points. A missing file or a failed read gives an `info` finding. A package with no hash gets no read ([ADR-0075](adr/0075-maven-central-checksums.md)).
