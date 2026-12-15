# Changelog (0000077-packagist-nuget-reputation, 15 Dec 2026)

**Feature:** PHP and .NET reputation
**Version:** 0.57.0
**PR:** [#65](https://github.com/RAVINTIO/dependency-check/pull/65). The north-star skill sets the link in its post-merge commit

## What changed

- `registry-identity` blocks a Packagist entry whose dist URL differs from Packagist.
- `registry-identity` blocks a NuGet package whose `contentHash` differs from the NuGet catalog sha512 hash.
- `reputation` applies the npm spike and unused rules to Packagist packages created in the last 365 days.
- The Composer parser keeps the `notification-url` host, so only packagist.org entries get a request.
- ADR-0071 records the design.

## Why

A forged Composer dist URL or NuGet hash passed unnoticed, and Packagist had no reputation check.

## Deviations

- NuGet gets no reputation check. It serves total downloads only, so no rule has input. ADR-0064 allows a row to close a source with a recorded reason.

## Validation results

- Clean-clone `npm test`: 1530 passed, 0 failed.
- Live scans blocked a forged `psr/container` dist URL and a forged `Serilog` hash. Real entries passed.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
