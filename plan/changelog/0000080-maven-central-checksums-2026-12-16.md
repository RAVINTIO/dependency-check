# Changelog (0000080-maven-central-checksums, 16 Dec 2026)

**Feature:** Maven Central checksums
**Version:** 0.60.0
**PR:** [#69](https://github.com/RAVINTIO/dependency-check/pull/69). The north-star skill sets the link in its post-merge commit

## What changed

- The jar hasher computes SHA-1 beside SHA-256. Maven and sbt records now carry both tokens.
- A Maven Central client reads the `.jar.sha1` file of each hashed Maven record.
- Maven joins the `registry-identity` check. A SHA-1 that differs from Maven Central blocks at 100 points.
- A registry client can name its hash algorithms. The check sends no read for a record with none of them.
- ADR-0075 records the design and supersedes the `.sha1` rejection in ADR-0065.

## Why

A tampered jar in a local cache passed, as no check compared it with Maven Central. Goal item 1 of the north star asks for this comparison.

## Deviations

- Gradle records hold only SHA-256, so they get no Maven Central comparison.
- The ADR counter lagged `docs/adr/` at 0000060. The agent set it to 0000076.

## Validation results

- Clean-clone `npm test`: 1540 passed, 0 failed.
- A live `--maven` scan blocked a cached `junit` jar with one changed byte. The untouched jar gave no identity finding.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
