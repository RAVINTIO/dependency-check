# Execution Plan - java-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000061-java-registry-checks
**Version:** 0.46.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-126-java-checks.md](requirements/req-126-java-checks.md) | The licence and maintenance checks serve Maven packages |
| [req-127-gradle-hashes.md](requirements/req-127-gradle-hashes.md) | Gradle records take verification hashes |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-137 | Performance | Reads | At most one deps.dev read per Maven package version per scan | Test counts fetch calls |
| NFR-138 | Reliability | Stability | Every 0.45.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.deps.dev/v3/systems/maven/packages/{name}/versions/{version} | deps.dev version data (consumed) | Java checks |

## Data Model Summary

No schema change. Maven packages gain findings of existing kinds, and Gradle records gain integrity values. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| DD[deps.dev versions and Scorecard]
    CLI -->|read| VM[gradle/verification-metadata.xml]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain Maven | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| `manifestFor('gradle.lockfile')` names a companion | `src/scanner/test/gradle-lock.test.mjs:47` expects `null` | U2 |
| A Gradle scan reads one more sibling | `src/scanner/test/scan.test.mjs` holds no `gradle.lockfile` scan outside the truncated-tree list. none found | U2 |
| New test file | `java-registry.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | eed49b3 | U1, U2 |
| src/scanner/lib/ecosystems.mjs | eed49b3 | U1, U2 |
| src/scanner/lib/gradle-verification.mjs | new | U2 |
| src/scanner/test/gradle-lock.test.mjs | b745479 | U2 |
| src/scanner/test/java-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/java-registry.test.mjs | 1 | U2 shares `scan.mjs` and `ecosystems.mjs` | none |
| U2 | U1 | src/scanner/lib/gradle-verification.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/gradle-lock.test.mjs, src/scanner/test/java-registry.test.mjs | 2 | Shares files with U1 | none |
| U3 living docs | U2 | docs/java-gradle.md, docs/java-maven.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-057 | deps.dev lists every licence that applies to a version | A tier may differ |

## Open Questions

None.
