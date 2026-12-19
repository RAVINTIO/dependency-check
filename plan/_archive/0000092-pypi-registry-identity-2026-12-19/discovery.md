---
title: "Discovery - 0000092-pypi-registry-identity"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000092-pypi-registry-identity

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000089-malicious-corpus-audit-2026-12-18` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl starts at origin/main (PR #82)` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.69.0`.
- Constraining ADRs: ADR-0015 (registry identity rules), ADR-0053 (PyPI registry checks), ADR-0070 (registry-data clients), ADR-0085 (malicious corpus audit), ADR-0086 (malware-detection roadmap).
- Baseline: clean-clone `npm test`, 1583 passed, 0 failed.
- Backlog: 0000090 serves this row, so the brief takes it in. 0000091 serves row 0000093 and stays.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### PyPI identity source

- `pypi.org` is on the scan network allowlist. `src/scanner/lib/pypi-info.mjs` already reads `pypi.org/pypi/{name}/{version}/json` for licence and yanked data.
- `pypi.org/pypi/{name}/json` lists every release under `releases`, each file with `upload_time_iso_8601` and `digests.sha256`. A live read of `six` gave 29 releases.
- A live read of `pyhrev99` and `asyn-scan` answered 404 for the whole project.
- `IDENTITY_ECOSYSTEMS` in `src/scanner/lib/ecosystems.mjs` leaves out PyPI. ADR-0085 measured 0 of 5 PyPI corpus records caught.
- The Python lockfile parsers set `resolved` to a file URL, a `git+` URL, or null. No parser records an index URL from `requirements.txt`.
