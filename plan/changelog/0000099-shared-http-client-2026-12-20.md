# Changelog (0000099-shared-http-client, 20 Dec 2026)

**Feature:** Shared HTTP client
**Version:** 0.76.0
**PR:** [#90](https://github.com/RAVINTIO/dependency-check/pull/90). The north-star skill sets the link in its post-merge commit

## What changed

- `http-get.mjs` gives one capped GET with a timeout, a `GONE` symbol for 404, and a promise cache.
- Nine registry clients use it, and the copies are gone. The nine files went from 1695 lines to 1512.
- ADR-0093 records the design. Backlog entry 0000102 tracks four clients with weak mutation scores.

## Why

Goal item 1 asks for engineering excellence. The duplication audit found nine copies of the same code.

## Deviations

- `pypi-info` and `rubygems-info` no longer export `TIMEOUT_MS`. No module imported it from them.

## Validation results

- Clean-clone `npm test`: 1921 passed, 0 failed.
- Mutation scores held within 1 point for each moved client, apart from rubygems, which rose 1.4 points.
- Security review: no finding above informational.

## Skipped phases

None
