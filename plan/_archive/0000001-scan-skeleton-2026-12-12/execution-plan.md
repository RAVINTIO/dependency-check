# Execution Plan - scan-skeleton

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000001-scan-skeleton
**Version:** 0.1.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-repo-discovery.md](requirements/req-001-repo-discovery.md) | List every repo across the owner's organisations |
| [req-002-lockfile-inventory.md](requirements/req-002-lockfile-inventory.md) | Fetch and parse npm lockfiles into package version records |
| [req-003-decision-and-audit.md](requirements/req-003-decision-and-audit.md) | Score each package version, decide, and write the report |
| [req-004-scan-cli.md](requirements/req-004-scan-cli.md) | Run the scan with one command and clear exit codes |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Scoring speed | 1,000 package versions scored and reported in under 2 seconds | `node:test` timing test on a generated lockfile |
| NFR-002 | Security | Token confidentiality | Zero occurrences of the token value in stdout, stderr, or reports | Test runs the CLI with a fake token and searches every output |
| NFR-003 | Resilience | GitHub call timeout | Each call aborts after 30 seconds | Unit test asserts the `signal` passed to `fetch` |

## API Summary

The scanner exposes no HTTP API. It is a CLI client of the GitHub REST API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /user/repos | List repos across affiliations (consumed) | repo discovery |
| GET | /repos/{owner}/{repo}/contents/package-lock.json | Fetch the root lockfile (consumed) | lockfile inventory |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| scan report | scanner | schemaVersion, generatedAt, summary, repos | holds repo entries |
| repo entry | scanner | fullName, status, reason | holds package entries |
| package entry | scanner | name, version, score, decision, findings | none |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | none found. `package.json` script `node --test src/scanner/test/` picks up every `*.test.mjs` file. | U1, U2, U3, U4 |
| Workflow job or step edit | none found. No workflow names `test.yml`. | U5 |
| Public interface change | none found. The CLI is new. | U4 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/lockfile.mjs | new | U1 |
| src/scanner/lib/github.mjs | new | U2 |
| src/scanner/lib/score.mjs | new | U3 |
| src/scanner/lib/report.mjs | new | U3 |
| src/scanner/lib/scan.mjs | new | U4 |
| src/scanner/bin/dependency-check.mjs | new | U4 |
| package.json | new | U4 |
| .github/workflows/test.yml | new | U5 |
| docs/usage.md | new | U6 |
| docs/architecture-overview.md | new | U6 |
| docs/component-registry.md | new | U6 |
| docs/decisions-index.md | new | U6 |
| docs/dependency-graph.md | new | U6 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/lockfile.mjs, src/scanner/test/lockfile.test.mjs | 1 | none | none |
| U2 | none | src/scanner/lib/github.mjs, src/scanner/test/github.test.mjs | 1 | none | none |
| U3 | none | src/scanner/lib/score.mjs, src/scanner/lib/report.mjs, src/scanner/test/score.test.mjs, src/scanner/test/report.test.mjs | 1 | none | none |
| U4 | U1, U2, U3 | src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, package.json, src/scanner/test/cli.test.mjs | 2 | Wires the three batch 1 modules together | none |
| U5 | U4 | .github/workflows/test.yml | 3 | none | none |
| U6 | U4 | docs/usage.md, docs/architecture-overview.md, docs/component-registry.md, docs/decisions-index.md, docs/dependency-graph.md, their manifests in docs/manifest/, docs/manifest/README.md | 3 | none | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Repos keep `package-lock.json` at the root | Nested lockfiles go unscanned |
| A-002 | The token can list repos in every organisation that matters | SSO-enforced organisations stay hidden |

## Open Questions

None.
