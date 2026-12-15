---
title: "ADR 0053: PyPI registry checks"
summary: "How the licence and maintenance checks serve PyPI, and how pdm.lock and pylock.toml read."
status: "accepted"
component: "scanner"
version: "0.40.0"
---
# ADR-0053 - PyPI registry checks

**Feature:** 0000055-pypi-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T03:57:49Z

## Context

ADR-0030 reads Python lockfiles, and the known-vulnerability check serves PyPI. The licence and maintenance checks serve npm, Conan, and vcpkg only. PDM and the PEP 751 `pylock.toml` lockfiles go unread.

## Decision

- A PyPI client reads the version JSON from `pypi.org` with no token, caches it per scan, and caps each body at 5 MB.
- The licence check takes `license_expression`, then a `license` value that parses as an id, then mapped classifiers joined by `OR`, then the raw text.
- A failed read gives no licence finding and a maintenance info finding.
- A yanked version gives a maintenance warn at the deprecated weight. A GitHub project URL takes the Scorecard path that C++ ports use.
- `pdm.lock` and `pylock.toml` parse through the TOML subset reader, with direct names from `pyproject.toml`.
- A PDM package outside the `default` group counts as dev.
- The term "yanked version" enters the glossary for a withdrawn PyPI release.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| deps.dev for PyPI licences | One client for all, but deps.dev gives no yanked flag | Rejected |
| The PyPI project JSON with no version | Returns the latest release, not the pinned one | Rejected |
| Free-text `license` first | Many packages put a whole licence text there | Rejected |

## Consequences

- PyPI packages gain licence and maintenance findings, with one PyPI read per version per scan.
- `BSD License` maps to `BSD-3-Clause`, which shares the approved tier with the other BSD forms.
