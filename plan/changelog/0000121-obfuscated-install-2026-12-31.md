# Changelog (0000121-obfuscated-install, 31 Dec 2026)

**Feature:** Obfuscated install block
**Version:** 0.93.0
**PR:** [#112](https://github.com/RAVINTIO/dependency-check/pull/112). The north-star skill sets the link in its post-merge commit

## What changed

- `hidesPayload` folds the code that `eval`, `Function`, or a `vm` run call gets. It flags code that decodes to a `child_process` or network load, up to 3 levels deep.
- The tarball summary lists the install files that hide a payload, from the install scripts in `package.json`.
- `registry-identity` blocks such a version at 100 points, at any age.
- The benchmark scores `obfuscated-install` at precision 1 and recall 0.667.

## Why

Item 4 of the behaviour-based goal: obfuscated install scripts (ADR-0103, ADR-0104).

## Deviations

- The security review added a cap of 50 decoded strings per file.
- ADR-0103 got a `## Revision` section in place of an edit to its original text.

## Validation results

- Clean-clone `npm test`: 2309 passed, 0 failed.
- Redirect: precision 1, recall 1. Obfuscated install: precision 1, recall 0.667.

## Skipped phases

None
