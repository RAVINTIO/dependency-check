# Changelog (0000061-java-registry-checks, 15 Dec 2026)

**Feature:** Java registry checks and Gradle hashes
**Version:** 0.46.0
**PR:** [#53](https://github.com/RAVINTIO/dependency-check/pull/53). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks serve Maven packages, from the deps.dev `maven` version data.
- A `gradle.lockfile` takes each package hash from `gradle/verification-metadata.xml`. A missing file gives no note.
- ADR-0059 records the design. Backlog entry 0000061 leaves the backlog.

## Why

Maven packages got no licence or maintenance findings, and every Gradle package warned on its hash.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1497 passed, 0 failed.
- A live scan gave a licence warn and took a hash from the verification file.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live deprecated Maven version. A test covers it.

## Skipped phases

None
