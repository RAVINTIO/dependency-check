# Changelog (0000096-security-hardening, 20 Dec 2026)

**Feature:** Security hardening
**Version:** 0.73.0
**PR:** [#87](https://github.com/RAVINTIO/dependency-check/pull/87). The north-star skill sets the link in its post-merge commit

## What changed

- The sbt classpath parser runs in linear time on hostile output and still reads coloured or quoted paths.
- Local lockfile reads refuse symbolic links. The report lists such a lockfile as skipped.
- Yarn entry fields use a null-prototype map. Pubspec, cpp ports, Hex, NuGet, and repo archive URLs encode or validate each part.
- GitHub reads that carry a token follow redirects only within the API origin. The CLI log passes through `redact`.
- The read cache streams bodies and stores nothing past its entry cap.
- ADR-0090 records the roadmap. ADR-0091 records these fixes.

## Why

Goal item 3 of the north star asks for security throughout. Six audit subagents found these issues.

## Deviations

- A self-link lockfile now reads "is a symbolic link" in place of "could not be opened (ELOOP)".
- The plan named `redirect: 'error'`. The build follows same-origin redirects, so renamed repos still read.

## Validation results

- Clean-clone `npm test`: 1652 passed, 0 failed.
- Hostile sbt output: 596 ms for 40k characters before, 1 ms for 400k characters now.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
