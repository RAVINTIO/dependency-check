# ADR-0106: PyPI content signals

**Status:** Accepted
**Date:** 2026-12-31
**Decided by:** agent

## Context

North-star item 6 asks the young package signals to read `setup.py` and `.pth` files. Malicious PyPI packages run a shell download from `setup.py` at install time, or hide code in a `.pth` file that Python runs at every start. The PyPI identity check reads release dates and no file contents.

## Options

1. For a young PyPI package, read the sdist and one wheel of the version. Block when `setup.py` pipes a download to a shell, or a `.pth` line runs hidden code.
2. Read the files of every PyPI package, whatever its age.
3. Warn only.

## Decision

Option 1. A young package is under 30 days old, the same gate as the npm signals (ADR-0088). The gate bounds the downloads to the packages most likely to be hostile. Option 2 downloads every Python package on every scan. Option 3 lets the payload run at install.

The scanner verifies each file against its PyPI `sha256` and reads it in memory. It reads a zip with Node's `zlib` and no new dependency (ADR-0002). It runs no Python.

## Consequences

- `content-signals.mjs` holds `downloadsAndRuns` and `pthRunsHiddenCode`. Both read text only, so row 0000124 can reuse the download rule for `extconf.rb`.
- `pypi-archive.mjs` reads `.tar.gz` and `.whl` files from `files.pythonhosted.org`.
- The benchmark scores `install-download`, and `obfuscated-install` adds the `.pth` rule.
