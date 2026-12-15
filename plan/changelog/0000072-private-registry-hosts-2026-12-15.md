# Changelog (0000072-private-registry-hosts, 15 Dec 2026)

**Feature:** Private registry hosts
**Version:** 0.52.0
**PR:** [#60](https://github.com/RAVINTIO/dependency-check/pull/60). The north-star skill sets the link in its post-merge commit

## What changed

- A `pubspec.lock` entry from a host other than pub.dev gets its archive URL in `resolved`.
- A `mix.lock` Hex entry from a repo other than `hexpm` gets `hex:{repo}/{name}@{version}` in `resolved`.
- The pub.dev and hex.pm clients send no request for such an entry, so it takes no public licence or maintenance data.
- `docs/dart-packages.md` and `docs/elixir-packages.md` describe the rule. ADR-0066 records the design.

## Why

A private package with a public name took the licence and maintenance data of the public package.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1515 passed, 0 failed.
- Live scans gave private `iconsax` and `ejabberd` no finding, while public entries kept their warns.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
