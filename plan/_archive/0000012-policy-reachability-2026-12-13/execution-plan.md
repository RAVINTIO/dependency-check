# Execution Plan - policy-reachability

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000012-policy-reachability
**Version:** 0.13.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-057-source-imports.md](requirements/req-057-source-imports.md) | Read the imported package names from a folder or the GitHub archive |
| [req-058-unused-reachability.md](requirements/req-058-unused-reachability.md) | Flag unused direct dependencies and halve dev-only advisories |
| [req-059-allowlist.md](requirements/req-059-allowlist.md) | Apply the allowlist, and wire the reader and flags |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-061 | Performance | Calls | At most 2 GitHub requests per repo for imports, none with `--no-imports` | Test counts fake fetch calls |
| NFR-062 | Security | Token safety | The token reaches the API host only | Test inspects the archive request headers |
| NFR-063 | Security | Size | 64 MB compressed, 256 MB unpacked, 20,000 files, 1 MB per file | Tests with oversized input |
| NFR-064 | Usability | Noise | An unused dependency alone stays under the warn threshold | Test sums the points |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/tarball | Default branch archive, a redirect to the archive host (consumed) | Source imports |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. Repo entries gain `importScan`, an additive change to 1.4.0. Findings gain the check ids `unused-dependency` and `allowlist`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| repo entry | scanner | fullName, status, importScan, packages | one per repo |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: repos, lockfiles, source trees, archives]
    CLI -->|HTTPS GET| CL[GitHub archive host, no token]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| NPM[npm registry and other feeds]
    CLI -->|read| SRC[local source folder]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Repo entries gain `importScan` | `src/scanner/test/scan.test.mjs` and `src/scanner/test/report.test.mjs` assertions on repo entry shape | U3 |
| A default check that adds unused findings | `src/scanner/test/scan.test.mjs` and `src/scanner/test/cli.test.mjs` assertions on findings and decisions | U3 |
| GitHub scans send an archive request | `src/scanner/test/cli.test.mjs` and `src/scanner/test/scan.test.mjs` call counts | U3 |
| Dev-only advisories carry half points | `src/scanner/test/known-vulnerability.test.mjs` assertions on points | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/imports.mjs | new | U1 |
| src/scanner/lib/repo-archive.mjs | new | U1 |
| src/scanner/lib/tarball.mjs | 4640123 | U1 |
| src/scanner/lib/checks/unused-dependency.mjs | new | U2 |
| src/scanner/lib/checks/known-vulnerability.mjs | 4640123 | U2 |
| src/scanner/lib/scan.mjs | 4640123 | U3 |
| src/scanner/bin/dependency-check.mjs | 4640123 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/imports.mjs, src/scanner/lib/repo-archive.mjs, src/scanner/lib/tarball.mjs, their tests | 1 | Every later unit reads the import result | none |
| U2 | U1 | src/scanner/lib/checks/unused-dependency.mjs, src/scanner/lib/checks/known-vulnerability.mjs, their tests | 2 | Reads the U1 result shape | none |
| U3 | U2 | src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, their tests | 3 | Wires U1 and U2 | none |
| U4 living docs | U3 | docs/policy-checks.md, docs/usage.md, docs/architecture-overview.md, README.md, src/scanner/component.yml, src/scanner/docs/data-contract.md | 4 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-020 | Most repos load runtime packages with static specifiers | A computed load gets 10 points |
| A-021 | GitHub keeps redirecting the archive request to another host | The reader reads the first answer when it holds the archive |

## Open Questions

None.
