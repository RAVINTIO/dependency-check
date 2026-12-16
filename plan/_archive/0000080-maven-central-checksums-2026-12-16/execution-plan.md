# Execution Plan - maven-central-checksums

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000080-maven-central-checksums
**Version:** 0.60.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-141-sha1-jar-hashes.md](requirements/req-141-sha1-jar-hashes.md) | Cached jars carry SHA-1 beside SHA-256 |
| [req-142-maven-central-checksums.md](requirements/req-142-maven-central-checksums.md) | Maven records compare SHA-1 with Maven Central |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-165 | Performance | Hashed only | No checksum read for a Maven record with no hash | Test that counts requests |
| NFR-166 | Reliability | Stability | Every 0.59.0 form keeps its packages and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://repo1.maven.org/maven2/{group path}/{artifact}/{version}/{artifact}-{version}.jar.sha1` | Jar SHA-1 (consumed) | Maven Central checksums |

## Data Model Summary

No schema change. Maven integrity strings gain a `sha1-` token. The data contract stays as it is.

## Component Interactions

```mermaid
flowchart LR
    J[jar hasher] --> M[Maven records]
    M --> I[registry-identity check]
    I --> C[Maven Central client]
    C -->|GET| X[repo1.maven.org]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Hash line output gains a SHA-1 field | `resolved-hashes.test.mjs` matches hash lines and integrity strings | U1 |
| Identity check serves Maven | `ecosystems.test.mjs` lists `IDENTITY_ECOSYSTEMS`. `scan.test.mjs` Maven fixtures may gain reads | U2 |
| New test file | `maven-central-checksums.test.mjs`. The root `npm test` glob picks it up | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/jar-hashes.mjs | 000372b | U1 |
| src/scanner/test/resolved-hashes.test.mjs | 000372b | U1 |
| src/scanner/lib/registry-data.mjs | 4787cb3 | U2 |
| src/scanner/lib/ecosystems.mjs | 4787cb3 | U2 |
| src/scanner/lib/scan.mjs | ac3b6c9 | U2 |
| src/scanner/test/maven-central-checksums.test.mjs | new | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/jar-hashes.mjs, src/scanner/test/resolved-hashes.test.mjs | 1 | REQ-142 compares the SHA-1 that U1 adds | none |
| U2 | U1 | src/scanner/lib/registry-data.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/checks/registry-identity.mjs, src/scanner/test/maven-central-checksums.test.mjs | 2 | Needs the U1 SHA-1 tokens | none |
| U3 living docs | U2 | docs/java-maven.md, docs/scala-packages.md, docs/java-gradle.md, docs/checks.md, docs/decisions-index.md, docs/usage.md, docs/architecture-overview.md, docs/lockfile-forms.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-071 | Maven Central keeps a `.jar.sha1` file beside each jar | A record gets an `info` finding |

## Open Questions

None.
