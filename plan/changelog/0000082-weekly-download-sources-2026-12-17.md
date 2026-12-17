# Changelog (0000082-weekly-download-sources, 17 Dec 2026)

**Feature:** Weekly download sources
**Version:** 0.62.0
**PR:** [#71](https://github.com/RAVINTIO/dependency-check/pull/71). The north-star skill sets the link in its post-merge commit

## What changed

- The PyPI stats client reads weekly and monthly downloads from pypistats.org for a package first published in the last 365 days.
- PyPI reputation now takes the download spike and unused rules, as npm does.
- A failed or missing pypistats read leaves downloads unknown, so the no-dependents rule still applies.
- ADR-0077 records the design and the reasons that close the rest of goal item 3.

## Why

PyPI reputation had no download data. Goal item 3 of the north star asks for weekly downloads where an allowed host serves them.

## Deviations

- NuGet closes with a reason: its search service serves all-time counts only.
- RubyGems closes with a reason: it serves all-time counts only.
- pub closes with a reason: pub.dev serves a 30-day count only.

## Validation results

- Clean-clone `npm test`: 1546 passed, 0 failed.
- A live pypistats read of `requests` gave 350661202 weekly downloads. An old package sent no pypistats request.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
