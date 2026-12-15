# Changelog (0000071-resolved-tree-hashes, 15 Dec 2026)

**Feature:** Hashes for resolved Maven and sbt trees
**Version:** 0.51.0
**PR:** [#59](https://github.com/RAVINTIO/dependency-check/pull/59). The north-star skill sets the link in its post-merge commit

## What changed

- `--sbt` hashes each Coursier jar on the classpath and sets its `integrity` to a sha256 value.
- `--maven` hashes each resolved jar in the local Maven repository the same way.
- A jar missing from disk keeps no hash, so the `integrity-missing` finding still reports it.
- `docs/java-maven.md` and `docs/scala-packages.md` describe the hashes. ADR-0065 records the design.

## Why

Projects resolved with `--maven` or `--sbt` produced packages with no hash, so every one raised `integrity-missing`.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1512 passed, 0 failed.
- A live sbt scan gave log4j a hash that matches `sha256sum` of the jar.
- A live Maven scan gave commons-codec 1.17.0 a sha256 hash.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
