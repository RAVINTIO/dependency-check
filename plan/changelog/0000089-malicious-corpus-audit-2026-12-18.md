# Changelog (0000089-malicious-corpus-audit, 18 Dec 2026)

**Feature:** Malicious corpus audit
**Version:** 0.69.0
**PR:** [#80](https://github.com/RAVINTIO/dependency-check/pull/80). The north-star skill sets the link in its post-merge commit

## What changed

- A new recorder, `src/scanner/test/fixtures/corpus/record-corpus.mjs`, takes the 10 newest npm and 5 newest PyPI `MAL-` records from the OSV bucket.
- A new audit script, `audit.mjs` in the same folder, scans the corpus live and shows which checks catch each package without its advisory.
- A new offline test covers the corpus shape and the `classify` rule.
- ADR-0085 records the design and the 2026-12-18 result.
- Backlog entries 0000090 and 0000091 hold the two gaps.

## Why

Goal item 4 of the north star asks the agent to run every check against known-malicious packages and file each miss.

## Deviations

- `integrity-missing` fired on every package, because the audit lockfile holds no hashes. The audit sets it aside as an artefact.

## Validation results

- Clean-clone `npm test`: 1583 passed, 0 failed.
- Live audit: 10 of 10 npm packages caught without the advisory, 0 of 5 PyPI packages.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
