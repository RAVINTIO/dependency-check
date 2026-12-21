# Changelog (0000109-young-npm-no-install-script, 21 Dec 2026)

**Feature:** Young npm malware without install scripts
**Version:** 0.84.0
**PR:** [#101](https://github.com/RAVINTIO/dependency-check/pull/101). The north-star skill sets the link in its post-merge commit

## What changed

- `registry-identity` blocks a young npm package with 1 maintainer and no install script at 80 points. The trigger is an entry file that sends the browser to an outside URL.
- The tarball summary lists the code files that redirect. The slim registry record keeps `main`.
- `young-tarball-study.mjs` measures tarball signals live, outside `npm test`.

## Why

North-star item 7 asks to close backlog 0000095. `stonebrook-amber` ran no install script, so it got only a warn (ADR-0099).

## Deviations

- The plan named `registry.mjs` in no unit. The block needs `main`, so U2 added it to the slim record.
- Five more docs gained a line, as the doc rules required.

## Validation results

- Clean-clone `npm test`: 2238 passed, 0 failed.
- Study: 0 of 396 young single-maintainer packages matched. A live read finds the redirect in `stonebrook-amber`.
- Security review: two low findings mitigated, one informational finding accepted.

## Skipped phases

None
