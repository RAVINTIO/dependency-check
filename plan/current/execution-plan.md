# Execution Plan - sbt-resolver

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000067-sbt-resolver
**Version:** 0.50.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-131-sbt-resolver.md](requirements/req-131-sbt-resolver.md) | An `--sbt` option resolves root `build.sbt` projects |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-145 | Performance | Bounded run | One sbt run per root `build.sbt`, stopped after 600 seconds | Test with a fake resolver |
| NFR-146 | Reliability | Stability | Every 0.49.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It runs the local `sbt` program.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| exec | `sbt -batch "export Runtime/fullClasspath"` | Local sbt resolver (consumed) | sbt resolver |

## Data Model Summary

No schema change. sbt projects give Maven records of the existing shape. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|execFile| SBT[sbt in the project folder]
    SBT -->|classpath text| CLI
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Maven adapter lists `build.sbt` | `src/scanner/test/ecosystems.test.mjs:24` lists every lockfile name | U1 |
| A scan finds `build.sbt` | `src/scanner/test/scan.test.mjs:1782`, `:1796`, and `:1828` list or count each unread lockfile name. Rework found them | U1 |
| CLI usage gains `--sbt` | `src/scanner/test/cli.test.mjs:158`, `:410`, `:520` match the usage prefix only. No edit | U1 |
| New test file | `sbt-resolver.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/scan.mjs | a72ff84 | U1 |
| src/scanner/lib/ecosystems.mjs | a72ff84 | U1 |
| src/scanner/lib/lockfile-search.mjs | 7a91c71 | U1 |
| src/scanner/bin/dependency-check.mjs | 7f51957 | U1 |
| src/scanner/test/ecosystems.test.mjs | 9b55a3c | U1 |
| src/scanner/lib/sbt-classpath.mjs | new | U1 |
| src/scanner/test/sbt-resolver.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/sbt-classpath.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/lockfile-search.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/sbt-resolver.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/scala-packages.md, docs/usage.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-061 | sbt prints Coursier cache paths with a `/maven2/` segment | A jar gives no record |

## Open Questions

None.
