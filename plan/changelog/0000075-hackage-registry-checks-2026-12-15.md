# Changelog (0000075-hackage-registry-checks, 15 Dec 2026)

**Feature:** Hackage checks
**Version:** 0.55.0
**PR:** [#63](https://github.com/RAVINTIO/dependency-check/pull/63). The north-star skill sets the link in its post-merge commit

## What changed

- Hackage records get `licence` and `maintenance-health` findings from the cabal file of their version on Hackage.
- The licence check maps Cabal licence names to SPDX, so `BSD3` reads as `BSD-3-Clause`.
- A version that Hackage lists as deprecated warns.
- `docs/haskell-packages.md` and `docs/licence-checks.md` describe the checks. ADR-0069 records the design.

## Why

Haskell packages had no licence or maintenance finding.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1524 passed, 0 failed.
- A live scan warned on the deprecated `aeson` 0.7.0.0 and the GPL `hledger-lib` 1.32.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
