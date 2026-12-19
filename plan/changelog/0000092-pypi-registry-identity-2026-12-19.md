# Changelog (0000092-pypi-registry-identity, 19 Dec 2026)

**Feature:** PyPI registry identity
**Version:** 0.70.0
**PR:** [#83](https://github.com/RAVINTIO/dependency-check/pull/83). The north-star skill sets the link in its post-merge commit

## What changed

- A PyPI project client reads `pypi.org/pypi/{name}/json` once per name per run.
- PyPI joins the `registry-identity` check. A package or version that PyPI lacks blocks at 80 points.
- A PyPI version under 7 days old, or a package under 30 days old, warns at 20 points.
- A record from git or another host gets an `info` finding. With `--no-public-lookup`, a record with no `resolved` URL also gets one.
- ADR-0087 records the design.

## Why

The corpus audit in ADR-0085 caught 0 of 5 malicious PyPI packages. PyPI had removed each one. Goal item 1 of the north star asks for PyPI identity. The live audit now catches 5 of 5.

## Deviations

- The design named `--allow-package` as the opt-out for private names, but it never accepts a block. `--no-public-lookup` now skips PyPI records with no `resolved` URL.
- PR #82 emptied `docs/architecture-overview.md`. The agent restored it from its parent commit.

## Validation results

- Clean-clone `npm test`: 1599 passed, 0 failed.
- A live scan blocked `pyhrev99==0.0.1` and left `requests==2.32.3` clean.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
