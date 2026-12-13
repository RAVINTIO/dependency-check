# Execution Plan - licence-sbom

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000011-licence-sbom
**Version:** 0.12.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-054-licence-data.md](requirements/req-054-licence-data.md) | Parse licences and keep licence and hash data |
| [req-055-licence-rules.md](requirements/req-055-licence-rules.md) | Weigh licences against the lists and the previous release |
| [req-056-sbom.md](requirements/req-056-sbom.md) | Write a CycloneDX SBOM per repo, and wire the check and flags |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-057 | Performance | Calls | No request beyond the packument the scan already reads | Test counts fake fetch calls |
| NFR-058 | Security | File safety | Each SBOM gets mode 0600 and never replaces a file | Test inspects the files |
| NFR-059 | Security | Reason safety | Reasons carry constants only | Test with a hostile licence |
| NFR-060 | Usability | Noise | Weak copyleft alone stays under the warn threshold | Test sums each rule against the threshold |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://registry.npmjs.org/{name} | Packument, read by the existing client (consumed) | Licence rules |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. Package entries gain `license` and `integrity`, an additive change to 1.3.0. Findings gain the check id `licence`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| package entry | scanner | name, version, license, integrity | one per name and version per repo |
| SBOM file | scanner | bomFormat, specVersion, components | one per scanned repo |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: repos, lockfiles, source trees]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| EPSS[FIRST EPSS API]
    CLI -->|HTTPS GET| KEV[CISA KEV file on GitHub]
    CLI -->|HTTPS GET| TOP[npm-high-impact file on GitHub]
    CLI -->|HTTPS GET| NPM[npm registry: metadata, attestations, tarballs, search]
    CLI -->|HTTPS GET| DD[deps.dev API: Scorecards]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Package entries gain `license` and `integrity` | `src/scanner/test/scan.test.mjs`, `src/scanner/test/report.test.mjs`, and `src/scanner/test/lockfile.test.mjs` assertions on entry shape | U1 |
| A default check that adds licence findings | `src/scanner/test/scan.test.mjs` and `src/scanner/test/cli.test.mjs` assertions on findings and decisions | U2, U3 |
| The CLI writes SBOM files | `src/scanner/test/cli.test.mjs` assertions on the output folder and stdout | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/licence.mjs | new | U1 |
| src/scanner/lib/lockfile.mjs | 2995942 | U1 |
| src/scanner/lib/registry.mjs | 2995942 | U1 |
| src/scanner/lib/checks/licence.mjs | new | U2 |
| src/scanner/lib/sbom.mjs | new | U3 |
| src/scanner/lib/scan.mjs | 2995942 | U1 |
| src/scanner/bin/dependency-check.mjs | 2995942 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/licence.mjs, src/scanner/lib/lockfile.mjs, src/scanner/lib/registry.mjs, src/scanner/lib/scan.mjs, their tests | 1 | Every later unit reads its licence data | none |
| U2 | U1 | src/scanner/lib/checks/licence.mjs, src/scanner/test/licence-check.test.mjs | 2 | Reads the U1 parser | none |
| U3 | U2 | src/scanner/lib/sbom.mjs, src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, their tests | 3 | Wires the check and writes from the U1 report fields | none |
| U4 living docs | U3 | docs/licence-checks.md, docs/usage.md, docs/architecture-overview.md, README.md, src/scanner/component.yml, src/scanner/docs/data-contract.md | 4 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-019 | npm keeps writing `license` into lockfile entries | The check falls back to the registry licence |

## Open Questions

None.
