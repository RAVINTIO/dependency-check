# Changelog (0000070-vcpkg-baseline-resolution, 15 Dec 2026)

**Feature:** vcpkg baseline versions
**Version:** 0.37.0
**PR:** [#44](https://github.com/RAVINTIO/dependency-check/pull/44). The north-star skill sets the link in its post-merge commit

## What changed

- A vcpkg port with no override or minimum now reads its version from `versions/baseline.json` at the `builtin-baseline` commit.
- A port version above 0 reads as `{version}#{port-version}`, as vcpkg writes it.
- A failed read, or a port the file lacks, keeps the `baseline-` label, and the note says why.
- `docs/cpp-packages.md` lists the rules. ADR-0050 records the design. Backlog entry 0000070 leaves the backlog.

## Why

The SBOM held a `baseline-` label in place of a port version.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1452 passed, 0 failed.
- A live scan at vcpkg tag 2024.01.12 read three port versions from the baseline file.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
