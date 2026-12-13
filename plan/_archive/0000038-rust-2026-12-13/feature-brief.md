---
title: "Feature Brief - rust"
summary: "Scan Cargo lockfiles through a crates.io adapter, with OSV, hash, and SBOM checks."
status: "approved"
version: "0.20.0"
---
# Feature Brief - rust

**Feature ID:** 0000038-rust

## Business Goal

Today the scan finds no Rust lockfile, so a Rust repo gets no report. This row adds a crates.io adapter. Each crate then gets the vulnerability, hash, and SBOM checks.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Cargo lockfiles | As a repo owner, I see each `Cargo.lock` crate scanned, with direct flags and checksums | must-have | 1 |
| Rust checks | As a repo owner, I see crates.io advisories and `pkg:cargo` SBOM entries for Rust crates | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Both features | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Reads `Cargo.lock` through a crates.io adapter |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/contents/{path}` with the raw media type |
| scanner | OSV API | HTTPS | `POST /v1/querybatch` with ecosystem `crates.io` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ESM) with JSDoc types |
| Runtime | Node.js 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` |
| IaC | none |
| Cloud | none |
| Compute | local CLI |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- `Cargo.lock` versions 1 to 4, read through the TOML subset reader.
- Direct flags from the workspace members in the lockfile.
- OSV, hash, and SBOM results for crates.

### Out of Scope
- Dev and build flags. `Cargo.lock` does not record them, so every crate reads runtime.
- Yanked crate detection. It needs a crates.io client.

### Deferred
- Licence and maintenance checks for Rust. A backlog entry covers them.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Stability | Every 0.19.0 form keeps its packages and flags | The existing suite passes |
| Fail closed | An unknown lockfile version raises a lockfile error | Test reads one |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- Every Cargo lockfile fits the TOML subset. Impact if wrong: the file reads unread with exit 4.

## Scenario Paths

**Happy path:**

> The owner scans a Rust repo. Each crate gets OSV, hash, and SBOM results, with direct flags from the members.

**First-run path:**

> No state persists between runs. Each run reads the files afresh.

**Error / sad path:**

> A lockfile names a version the parser does not know. The entry reads unread, and the run exits 4.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: Each registry or git package gives one crate record, and workspace members give none.
- [ ] AC-2: Crates a member names read direct, and each checksum becomes the crate hash.
- [ ] AC-3: Crates get OSV advisories under ecosystem `crates.io` and `pkg:cargo` SBOM URLs.
