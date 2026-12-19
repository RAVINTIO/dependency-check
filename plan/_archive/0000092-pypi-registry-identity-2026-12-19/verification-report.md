---
title: "Verification Report - 0000092-pypi-registry-identity"
summary: "Each acceptance criterion checked by running the scanner against live PyPI."
---
# Verification Report - 0000092-pypi-registry-identity

## Setup

The agent wrote a sample `requirements.txt` in the scratchpad that pins `pyhrev99==0.0.1` and `requests==2.32.3`. It ran `dependency-check scan --path` on it twice, once with `--no-public-lookup`. Nothing needed teardown.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-152 AC-1: package or version missing | CLI run against live PyPI | verified | `pyhrev99` gave `block 80 package not found on PyPI`. `requests` gave no identity finding. Exit 1. Rule at `src/scanner/lib/checks/registry-identity.mjs:339` |
| REQ-152 AC-2: other source or failed read | CLI run with `--no-public-lookup`, and unit run of the git and failed-read cases | verified | Both records gave `info 0 no resolved URL and public lookup off`. Skip rule at `registry-identity.mjs:297`. Failed-read finding at `registry-identity.mjs:425` |
| REQ-152 AC-3: corpus audit | Live run of `test/fixtures/corpus/audit.mjs` | verified | 15 caught, 0 missed. PyPI 5 of 5, each by `registry-identity` |
| REQ-153 AC-1: young version | Live read of `boto3` and its newest release | verified | `boto3 1.45.5` gave `warn 20 version published 0 days ago, under 7` |
| REQ-153 AC-2: young project | Unit run only | not-verifiable | No known PyPI project under 30 days old is stable enough to pin. The unit test in `pypi-registry-identity.test.mjs` covers it |
| REQ-153 AC-3: old release | Live read of `requests 2.32.3`, `Django 5.1`, and `six 1.16.0` | verified | Each gave no finding |
