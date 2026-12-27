# Changelog (0000117-redirect-literal-url, 27 Dec 2026)

**Feature:** Literal redirect URL
**Version:** 0.89.0
**PR:** [#109](https://github.com/RAVINTIO/dependency-check/pull/109). The north-star skill sets the link in its post-merge commit

## What changed

- `redirectsPage` needs the navigation target to be a quoted outside URL, or a plain name that the file declares with one.
- A URL elsewhere in the file no longer counts.
- The slim registry version keeps `exportsEntries`, up to 4 files of the root export.
- The young redirect block reads those files as well as `main`.
- `young-tarball-study.mjs` reports the rule on the files the check reads.

## Why

The human chose backlog 0000116. A bundled sign-in app matched with no hard-coded target (ADR-0102).

## Deviations

- The 9 oldest siblings pass the URL through a `const`. The row added the declared-name rule to keep them.

## Validation results

- Clean-clone `npm test`: 2261 passed, 0 failed.
- Package gate study: 0 of 829 match. Siblings: 46 of 46 match.
- Security review: two accepted findings.

## Skipped phases

None
