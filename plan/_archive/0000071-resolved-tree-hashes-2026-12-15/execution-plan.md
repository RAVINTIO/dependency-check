# Execution Plan - resolved-tree-hashes

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000071-resolved-tree-hashes
**Version:** 0.51.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-132-resolved-hashes.md](requirements/req-132-resolved-hashes.md) | Resolved records take cached jar hashes |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-147 | Security | No network | Hashes come from local files only | Test with no fetch |
| NFR-148 | Reliability | Stability | Every 0.50.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API and adds no network call.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| read | `~/.m2/repository` and Coursier cache jars | Local jar files (consumed) | Resolved hashes |

## Data Model Summary

No schema change. Resolved records gain integrity values. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    R[Maven or sbt resolver] -->|text| H[jar hasher]
    H -->|read| C[local jar caches]
    H -->|text with hash lines| P[Maven adapter]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Resolvers append hash lines | `src/scanner/test/maven-tree.test.mjs` and `sbt-resolver.test.mjs` call the real resolvers with fake commands. Their outputs name no cached jar, so no line appears | U1 |
| Parsers accept hash lines | `maven-tree.test.mjs` checks invalid lines. A hash line carries a fixed prefix that no tree line uses | U1 |
| New test file | `resolved-hashes.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/maven-tree.mjs | 7f51957 | U1 |
| src/scanner/lib/sbt-classpath.mjs | 28fe106 | U1 |
| src/scanner/lib/jar-hashes.mjs | new | U1 |
| src/scanner/test/resolved-hashes.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/jar-hashes.mjs, src/scanner/lib/maven-tree.mjs, src/scanner/lib/sbt-classpath.mjs, src/scanner/test/resolved-hashes.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/java-maven.md, docs/scala-packages.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-062 | The Maven local repo sits at `~/.m2/repository` | Maven records keep no hash |

## Open Questions

None.
