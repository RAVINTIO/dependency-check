---
title: "ADR 0087: PyPI registry identity"
summary: "How the registry identity check reads PyPI to block a removed release and warn on a young one."
status: "proposed"
component: "scanner"
version: "0.70.0"
---
# ADR-0087 - PyPI registry identity

**Feature:** 0000092-pypi-registry-identity
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-19T11:50:16Z

## Context

ADR-0085 measured 0 of 5 malicious PyPI packages caught. PyPI had removed each one and answers 404 for it. `IDENTITY_ECOSYSTEMS` leaves out PyPI, so no check reports a removed or young release. North-star goal item 1 asks for PyPI identity.

## Decision

- `createPypiProjectClient` in `pypi-info.mjs` reads `pypi.org/pypi/{name}/json` once per normalised name per run. It sends no credentials.
- PyPI joins `IDENTITY_ECOSYSTEMS`. The check routes PyPI records to a pure `pypiIdentityFindings` function.
- A 404 project blocks at 80. A version that `releases` lacks, or lists with no files, blocks at 80. These match the npm rules of ADR-0015.
- A version whose earliest file is under 7 days old warns at 20. A project whose earliest file is under 30 days old warns at 20.
- The check reads only records with no `resolved` value or one on `pypi.org` or `files.pythonhosted.org`. A `git+` URL or another host gets an `info` finding.
- A failed read gives an `info` finding.
- With `--no-public-lookup`, a record with no `resolved` value gets an `info` finding and no read. No option accepts a blocked package, so this flag is the opt-out for private names.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Add a PyPI client to the `hashes` map | That path reports a missing version as `info`, so a removed package stays silent | Rejected |
| Read `/pypi/{name}/{version}/json` per record | One read per version, and it gives no project age | Rejected |
| Give a private name with no PyPI project an `info` finding | The removed malware also has no project, so the corpus stays at 0 of 5 | Rejected |
| Compare lockfile hashes with PyPI digests | A lock pins many wheels per version. The value is lower than the removal check | Out of scope |

## Consequences

- Positive: the check flags a removed or young PyPI release before an advisory exists.
- Negative: a private package with no `resolved` URL blocks unless the owner passes `--no-public-lookup`.
- Negative: each PyPI name costs one more read per run.
