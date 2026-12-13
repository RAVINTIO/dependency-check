# Changelog (0000008-release-behaviour, 13 Dec 2026)

**Feature:** Release behaviour
**Version:** 0.9.0
**PR:** [#14](https://github.com/RAVINTIO/dependency-check/pull/14). The north-star skill sets the link in its post-merge commit

## What changed

- The registry slim cache keeps 4 release fields per version: an install script digest, the publisher, the unpacked size, and the dependency names.
- The `release-behaviour` check compares each version with its previous release in semver order.
- A release that adds an install script warns with 40 points.
- A changed install script, a first-time publisher, a patch dependency, and a size jump each add 10 points.
- The 10-point signs count only for a release under 365 days old.
- GitHub Actions with npm provenance counts as a known publisher.
- A release check reference holds the rules. ADR-0020 records them.

## Why

A takeover ships a release that behaves unlike the one before it. The ua-parser-js takeover added an install script. The event-stream takeover added a dependency from a first-time publisher. The north star asks the scanner to compare releases.

## Deviations

- A live scan of 553 versions gave 31 weak signs, 28 on releases over 365 days old. With maintenance signs, 10 old versions warned.
- The agent added the 365-day window for weak signs, and those warns fell to 0. ADR-0020 records the change.
- The review found 2 nits: equal publish times and leading zeros. Each has a test and a fix.

## Validation results

- Clean-clone `npm test`: 984 passed, 0 failed.
- core-js 2.6.6, es5-ext 0.10.54, and husky 5.1.0 each warned with 40 points for an added install script.
- 6 versions cost 3 packument requests and no other call. No report held script text.
- Security review: 0 critical, 0 high. 1 medium, mitigated.
- `not-verifiable` live: a size jump on a recent release.

## Skipped phases

None
