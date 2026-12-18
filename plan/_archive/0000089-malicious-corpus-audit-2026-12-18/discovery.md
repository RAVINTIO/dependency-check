---
title: "Discovery - 0000089-malicious-corpus-audit"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000089-malicious-corpus-audit

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000088-live-fixture-verification-2026-12-18` |
| Git pre-flight | `the branch starts at origin/main (PR #79) plus the record and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.68.0`.
- Constraining ADRs: ADR-0006 (advisory object), ADR-0079 (roadmap split), ADR-0084 (live fixtures).
- Baseline: clean-clone `npm test`, 1580 passed, 0 failed.
- Backlog: none open. This row comes from goal item 4.
- Repo instructions: none.

### Corpus source

- The OSV bucket on `osv-vulnerabilities.storage.googleapis.com` serves `{ecosystem}/modified_id.csv` and one JSON record per id. The npm list held 226195 `MAL-` ids on 2026-12-18.
- Each `MAL-` record names the package and its malicious versions in `affected[].versions`.
- The `known-vulnerability` check blocks any advisory that OSV marks as malware. The other checks never read OSV, so they show what the scanner catches without an advisory.
- The scanner reads npm from `package-lock.json` and PyPI from `requirements.txt` with `==` pins.
