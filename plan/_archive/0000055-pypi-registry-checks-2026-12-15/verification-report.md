---
title: "Verification Report - 0000055-pypi-registry-checks"
summary: "Acceptance criteria checked by local CLI scans against the live PyPI and OSV APIs."
---
# Verification Report - 0000055-pypi-registry-checks

## Setup

The agent wrote two scratch repos with a `pyproject.toml`. One held a `pdm.lock` and one held a `pylock.toml`. Each scan ran the CLI with `--no-source-diff` against the live `pypi.org` and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-119 AC-1 licence | CLI scan | verified | `requests` 2.32.3 (`Apache-2.0`) gave no licence finding. `chardet` 5.2.0 (`LGPL`) warned as outside the lists. `pycrypto` 2.6.1 (`Public domain`) warned as unparsed |
| REQ-119 AC-2 yanked | CLI scan | verified | `requests` 2.32.0 gave `maintenance-health: version yanked on PyPI` |
| REQ-119 AC-3 failed read | Test | verified | A failed fetch gave no licence finding and one maintenance info finding |
| REQ-120 AC-1 PDM | CLI scan and test | verified | The `pdm.lock` scan read 3 package versions. The test reads the dev flag from `groups` |
| REQ-120 AC-2 pylock | CLI scan | verified | The `pylock.toml` scan read 2 package versions, each with a `SHA-256` hash in the SBOM and no `integrity-missing` finding |
| REQ-120 AC-3 direct | CLI scan | verified | The report marks `requests` direct and `urllib3` not direct |
| NFR-125 reads | Test | verified | Two runs on one version made one PyPI call |
| NFR-126 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed PyPI read, as the agent cannot make `pypi.org` fail on demand. The test covers it.
