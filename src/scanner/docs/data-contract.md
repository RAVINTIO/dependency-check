---
title: "Data Contract: scanner"
summary: "Defines the precise schema of the scan report files that the scanner owns."
status: "active"
version: "0.31.0"
---
# Data Contract - scanner

**Component:** scanner
**Feature:** 0000001-scan-skeleton
**Owner:** scanner
**Schema Version:** 1.21.0

> This is the authoritative schema definition for this component's data. The scanner stores no tables. It writes JSON report files.

## Tables

### scan report (`scan-{timestamp}.json`)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| schemaVersion | integer | no | 1 | equals 1 |
| generatedAt | string | no | none | ISO-8601 UTC |
| tool | object | no | none | `name` and `version` |
| policy | object | no | none | `warnThreshold` from 1 to 100 |
| summary | object | no | none | `repos`, `scanned`, `skipped`, `allow`, `warn`, `block`, and `unreadLockfiles` counts |
| repos | array | no | `[]` | one entry per repo |

### repo entry

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| fullName | string | no | none | `owner/name`, or `local:{path}` for a local scan |
| archived | boolean | no | false | none |
| status | string | no | none | `scanned` or `skipped` |
| reason | string | yes | none | present when status is `skipped`, quotes at most 80 lockfile characters, no control characters |
| importScan | object | yes | none | present when status is `scanned`. `status` is `read` with `files`, or `skipped` with a constant `reason` |
| lockfiles | array | no | `[]` | one lockfile entry per lockfile the search found, plus one per lockfile name a failed or partial search could not reach |
| packages | array | no | `[]` | one entry per package version per lockfile |

### lockfile entry

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| path | string | no | none | the path from the repo root, or `**/{name}` for lockfiles a search could not reach |
| ecosystem | string | no | none | an adapter id: `npm`, `pypi`, `go`, `cargo`, `gem`, `composer`, `nuget`, `maven`, `swift`, `pub`, `hex`, `cran`, `bioconductor`, `hackage`, `conan`, `vcpkg`, or `actions` |
| status | string | no | none | `scanned` or `skipped` |
| reason | string | yes | none | present when status is `skipped` |
| note | string | yes | none | present on a scanned lockfile when the scan could not set every direct or dev flag (ADR-0027) |

### package entry

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| name | string | no | none | npm package name |
| version | string | no | none | npm version |
| ecosystem | string | no | none | the adapter id of the lockfile: `npm`, `pypi`, `go`, `cargo`, `gem`, `composer`, `nuget`, `maven`, `swift`, `pub`, `hex`, `cran`, `hackage`, `conan`, `vcpkg`, or `actions` |
| lockfile | string | no | none | the lockfile path from the repo root |
| direct | boolean | no | false | none |
| dev | boolean | no | false | none |
| depth | integer | no | none | 1 or more, the lowest depth of any copy |
| license | string | yes | null | the lockfile licence text, printable ASCII, 256 characters at most |
| integrity | string | yes | null | the lockfile integrity, as written |
| score | integer | no | 0 | 0 to 100 |
| decision | string | no | none | `allow`, `warn`, or `block` |
| findings | array | no | `[]` | each holds `checkId`, `severity`, `points`, `reason`, and an optional `advisory` |

**Indexes:**
- None. Each run writes its own file pair with mode 0600 and never replaces a file.

**Relationships:**
- None.

### SBOM file (`scan-{timestamp}-sbom-{slug}.cdx.json`)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| bomFormat | string | no | none | `CycloneDX` |
| specVersion | string | no | none | `1.5` |
| serialNumber | string | no | none | `urn:uuid:` and a random UUID |
| version | integer | no | 1 | equals 1 |
| metadata | object | no | none | `timestamp` from the report, `tools`, and the repo as `component` |
| components | array | no | `[]` | 1 `library` per name and version, with `bom-ref`, `name`, `version`, `purl`, and optional `hashes` and `licenses` |

**Indexes:**
- None. The CLI writes 1 file per scanned repo with mode 0600 and never replaces a file. The slug keeps letters, digits, dots, and hyphens.

**Relationships:**
- Each SBOM file shares the stem of its scan report.

## Invariants

- `decision` is `block` when any finding has severity `block`.
- Each finding's `points` is an integer from 0 to 100. The scorer clamps and floors the value a check returns. It counts a value that is not a finite number as 0.
- `score` is the sum of finding points, capped at 100.
- No field holds the GitHub token.
- `advisory` appears only on a `known-vulnerability` finding from an OSV record.
- An `allowlist` finding sits only on a package version that decides `allow`. Its score still counts every other finding.
- `advisory.epss` is null or holds `score` and `percentile` from 0 to 1. `advisory.kev` is null when KEV data failed or the scan has no KEV client. Otherwise it is true only when the KEV list holds a CVE of the advisory.
- Each name and version pair appears once per lockfile. The scanner merges duplicate copies within a lockfile into one entry.
- `unreadLockfiles` counts the lockfile entries whose status is `skipped`.
- A merged entry is `direct` if any copy is direct. It is `dev` only if every copy is dev.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 1.0.0 | Initial schema | applied | no |
| M-002 | 1.1.0 | Optional `advisory` on findings: `id`, `aliases`, `severity`, `fixedIn`, `url` | applied | no |
| M-003 | 1.2.0 | `advisory` gains `cves`, `epss`, `kev`, and `breakingFix` | applied | no |
| M-004 | 1.3.0 | The package entry gains `license` and `integrity`. The SBOM file joins the contract | applied | no |
| M-005 | 1.4.0 | The scanned repo entry gains `importScan` | applied | no |
| M-006 | 1.5.0 | Repo entries gain `lockfiles`, package entries gain `ecosystem` and `lockfile`, and the summary gains `unreadLockfiles` | applied | no |
| M-007 | 1.6.0 | Lockfile entries gain an optional `note` | applied | no |
| M-008 | 1.7.0 | The `ecosystem` field gains `pypi`, and the SBOM gains `pkg:pypi` URLs | applied | no |
| M-009 | 1.8.0 | The `ecosystem` field gains `go`, and the SBOM gains `pkg:golang` URLs | applied | no |
| M-010 | 1.9.0 | The `ecosystem` field gains `cargo`, and the SBOM gains `pkg:cargo` URLs | applied | no |
| M-011 | 1.10.0 | The `ecosystem` field gains `gem`, and the SBOM gains `pkg:gem` URLs | applied | no |
| M-012 | 1.11.0 | The `ecosystem` field gains `composer`, and the SBOM gains `pkg:composer` URLs | applied | no |
| M-013 | 1.12.0 | The `ecosystem` field gains `nuget`, and the SBOM gains `pkg:nuget` URLs | applied | no |
| M-014 | 1.13.0 | The `ecosystem` field gains `maven`, and the SBOM gains `pkg:maven` URLs | applied | no |
| M-015 | 1.14.0 | The `ecosystem` field gains `swift`, and the SBOM gains `pkg:swift` URLs | applied | no |
| M-016 | 1.15.0 | The `ecosystem` field gains `pub`, and the SBOM gains `pkg:pub` URLs | applied | no |
| M-017 | 1.16.0 | The `ecosystem` field gains `actions`, and the SBOM gains `pkg:githubactions` URLs | applied | no |
| M-018 | 1.17.0 | The `ecosystem` field gains `hex`, and the SBOM gains `pkg:hex` URLs | applied | no |
| M-019 | 1.18.0 | The `ecosystem` field gains `cran`, and the SBOM gains `pkg:cran` URLs | applied | no |
| M-020 | 1.19.0 | The `ecosystem` field gains `hackage`, and the SBOM gains `pkg:hackage` URLs | applied | no |
| M-021 | 1.20.0 | The `ecosystem` field gains `conan` and `vcpkg`, findings gain the `vulnerability-not-assessed` check id, and the SBOM gains `pkg:conan` and `pkg:generic` URLs | applied | no |
| M-022 | 1.21.0 | The package `ecosystem` field gains `bioconductor`, and the SBOM gains `pkg:bioconductor` URLs | applied | no |
