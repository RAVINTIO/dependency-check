---
title: "Requirement: REQ-186 - PyPI content signals"
summary: "The scanner reads setup.py and .pth files of young PyPI packages and blocks install downloads and hidden code."
status: "active"
version: "0.95.0"
---
# Requirement: REQ-186 - PyPI content signals

**Feature:** 0000123-pypi-content
**Source:** US-182
**Priority:** must-have

## User Story

As a maintainer, I see a block when a young PyPI package hides code in `setup.py` or `.pth`, so it never runs.

## Functional Requirements
- `downloadsAndRuns(text)` is true for `curl` or `wget` piped to a shell or Python, or for `exec` or `eval` of a fetched body.
- `pthRunsHiddenCode(text)` is true for a line that starts with `import` and runs `exec`, `os.system`, or `subprocess`.
- `pypi-archive.mjs` reads a `files.pythonhosted.org` file, checks its `sha256`, and unpacks a `.tar.gz` or a `.whl`.
- It lists the top-level `setup.py` that downloads and runs, and each `.pth` file with hidden code.
- The identity check reads the sdist and the first wheel of a version whose package is under 30 days old. A hit blocks at 100 points.
- The corpus floors for `install-download` and `obfuscated-install` are precision 1 and recall 1.

## Acceptance Criteria
- [ ] AC-1: Find the Python signals
  - Given a `setup.py` that pipes a download to a shell, or a `.pth` line that runs decoded code
  - When the rules read it
  - Then each returns true
  - But a plain `setup()` call or a path line returns false
- [ ] AC-2: Read and block a young release
  - Given a young PyPI version whose sdist or wheel holds a hit
  - When the identity check reads it
  - Then it blocks at 100 points, and a hash mismatch or failed read gives an info finding
- [ ] AC-3: Score the rules
  - Given the benchmark corpus
  - When the benchmark runs
  - Then `install-download` and `obfuscated-install` meet precision 1 and recall 1

## Dependencies
- None.
