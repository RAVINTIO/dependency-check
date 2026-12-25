# Changelog (0000113-redirect-sibling-check, 25 Dec 2026)

**Feature:** Redirect sibling check
**Version:** 0.87.0
**PR:** [#105](https://github.com/RAVINTIO/dependency-check/pull/105). The north-star skill sets the link in its post-merge commit

## What changed

- `redirect-sibling-study.mjs` measures the young redirect rule over every package of one npm account.
- Five offline tests cover its `classify` function.
- ADR-0099 records the result: the signal matched all 44 packages of the `stonebrook-amber` account.
- Backlog 0000114 weighs a block past the version age gate.

## Why

The human asked to check the siblings of `stonebrook-amber` (ADR-0100).

## Deviations

- The account held 44 packages, not 36.

## Validation results

- Clean-clone `npm test`: 2250 passed, 0 failed.
- Live study: 8 `blocks-now`, 36 `match`, 0 `miss`, 0 `error`.
- Security review: one medium finding, filed as backlog 0000114.

## Skipped phases

None
