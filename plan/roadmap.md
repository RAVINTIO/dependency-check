---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000001-scan-skeleton | Scan skeleton | A CLI lists every repo across the human's organisations, reads each npm lockfile, and writes an auditable allow, warn, or block decision per dependency version | shipped | [#1](https://github.com/RAVINTIO/dependency-check/pull/1) |
| 2 | 0000002-known-vulnerabilities | Known vulnerabilities | Each version is checked against OSV advisories and MAL- malicious-package entries, and a fix version is reported | shipped | [#2](https://github.com/RAVINTIO/dependency-check/pull/2) |
| 3 | 0000003-exploit-priority | Exploit priority | Vulnerability weight uses the EPSS score and the CISA Known Exploited Vulnerabilities list, and flags a breaking-change upgrade | shipped | [#3](https://github.com/RAVINTIO/dependency-check/pull/3) |
| 4 | 0000004-registry-identity | Registry identity | The package exists in the registry, the lockfile hash matches, and versions under N days old are flagged | planned | - |
| 5 | 0000005-name-traps | Name traps | Typosquatting distance to popular names and dependency confusion for private names are flagged | planned | - |
| 6 | 0000006-build-provenance | Build provenance | npm provenance or a Sigstore attestation is verified, and tarball files absent from the tagged source are flagged | planned | - |
| 7 | 0000007-maintenance-health | Maintenance health | Activity, bus factor, deprecated or archived flags, and the OpenSSF Scorecard feed the score through deps.dev | planned | - |
| 8 | 0000008-release-behaviour | Release behaviour | Each version is compared with the previous one for install scripts, publisher changes, and size or dependency jumps | planned | - |
| 9 | 0000009-capability-diff | Capability diff | New network, filesystem, child-process, or eval use, new obfuscation, and oversized patch releases are flagged | planned | - |
| 10 | 0000010-reputation | Reputation | Downloads and dependents are judged against package age, and download spikes on new packages are flagged | planned | - |
| 11 | 0000011-licence-sbom | Licence and SBOM | Licences are checked against an approved list and for change since approval, and a CycloneDX SBOM is written per repo | planned | - |
| 12 | 0000012-policy-reachability | Policy and reachability | An allowlist, unused-dependency detection, transitive depth weighting, and vulnerable-function reachability apply | planned | - |

## Change log

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-12T02:22:31Z: roadmap written from the north star.
- 2026-12-12T02:23:03Z: 0000001-scan-skeleton set to active (first planned row).
- 2026-12-12T02:43:02Z: 0000001-scan-skeleton set to shipped (PR 1 squashed into main).
- 2026-12-12T02:51:44Z: 0000002-known-vulnerabilities set to active (first planned row).
- 2026-12-12T03:10:53Z: 0000002-known-vulnerabilities set to shipped (PR 2 squashed into main).
- 2026-12-12T08:47:49Z: 0000003-exploit-priority set to active (first planned row).
- 2026-12-12T09:29:03Z: 0000003-exploit-priority set to shipped (PR 3 squashed into main).
