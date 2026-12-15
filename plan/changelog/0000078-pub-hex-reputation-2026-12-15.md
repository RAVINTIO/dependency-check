# Changelog (0000078-pub-hex-reputation, 15 Dec 2026)

**Feature:** Dart and Elixir reputation
**Version:** 0.58.0
**PR:** [#66](https://github.com/RAVINTIO/dependency-check/pull/66). The north-star skill sets the link in its post-merge commit

## What changed

- `registry-identity` blocks a hosted pub package whose `sha256` differs from the pub.dev `archive_sha256`.
- `registry-identity` blocks a `hexpm` package whose outer hash differs from the hex.pm release `checksum`.
- `reputation` applies the npm unused rule to Hex packages created in the last 365 days.
- ADR-0072 records the design. The decisions index lost a duplicate ADR-0071 row.

## Why

A forged pub or Hex hash passed unnoticed, and Hex had no reputation check.

## Deviations

- pub gets no reputation check. pub.dev serves a 30-day count only, so no rule has input. ADR-0064 allows a row to close a source with a recorded reason.
- Hex gets no spike rule, as hex.pm serves no monthly count.

## Validation results

- Clean-clone `npm test`: 1533 passed, 0 failed.
- Live scans blocked a forged `path` hash and a forged `decimal` hash. Real hashes passed.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
