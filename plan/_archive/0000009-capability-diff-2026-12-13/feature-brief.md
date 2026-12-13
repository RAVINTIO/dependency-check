---
title: "Feature Brief - capability-diff"
summary: "Compare the code in each recent release with its previous release for added network, filesystem, child process, and dynamic code use, obfuscation, and oversized patches."
status: "approved"
version: "0.10.0"
---
# Feature Brief - capability-diff

**Feature ID:** 0000009-capability-diff

## Business Goal

A hijacked release often adds code that the package never had, such as a loader that runs a shell command. The north star asks the scanner to compare what each release can do with the release before it.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Tarball capability scan | As a repo owner, I get the capabilities and code size of each downloaded tarball, read in memory | must-have | 1 |
| Capability rules | As a repo owner, I see a warn when a recent release adds obfuscation, child process use, or dynamic code | must-have | 1 |
| Wiring and flag | As a repo owner, I can turn the downloads off with `--no-capability-diff` | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the capability scan to the tarball client and the `capability-diff` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | npm registry | HTTPS | `GET /{name}` and `GET /{name}/-/{file}-{version}.tgz`, read by the existing clients |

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
- A capability scan of `.js`, `.cjs`, and `.mjs` files in each tarball, run in memory.
- A tarball summary cache with the file list, the capabilities, and the code size, shared with source diff.
- Rules for added obfuscation, child process use, dynamic code, network use, and filesystem use, and an oversized patch.
- A `--no-capability-diff` flag.

### Out of Scope
- A full JavaScript parse, data flow, or reachability, which the policy and reachability row covers.
- Native binaries and WebAssembly.
- Releases over 365 days old.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Downloads | 2 tarballs at most per checked version, each downloaded once per run, at most 4 at once | Test counts fake fetch calls |
| Memory | The cache keeps a summary per tarball, never file contents | Test inspects the cache |
| Reason safety | Reasons carry constants only, never paths or code | Test with hostile file names |
| Noise | Network and filesystem use never warn alone | Test sums each rule against the threshold |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Tarballs stay in memory, under the caps in ADR-0018.

### Assumptions
- Text patterns find most capability use in published JavaScript. Impact if wrong: some added use goes unseen, and the other checks still apply.

## Scenario Paths

**Happy path:**

> The owner runs a scan. A recent release that adds an obfuscated `child_process` loader warns.

**First-run path:**

> The caches start empty in every run. No state persists between runs.

**Error / sad path:**

> A tarball cannot be read. The version gets one info finding, and a run-wide failure stops later downloads.

**Cross-session continuity:**

> Summaries live in memory only. A rerun repeats the downloads.

## Acceptance Criteria

- [ ] AC-1: A recent release that adds obfuscated code gives a `warn` worth 40 points.
- [ ] AC-2: Added child process use or dynamic code each gives a `warn` worth 20 points.
- [ ] AC-3: Added network use adds 10 points, and added filesystem use adds 5.
- [ ] AC-4: A patch release whose code grows by over half and over 100,000 bytes adds 10 points.
- [ ] AC-5: A release over 365 days old, a first release, or a version without a sha512 hash gets no download.
- [ ] AC-6: A tarball that cannot be read gives 1 info finding. Each tarball downloads once per run, shared with source diff.
- [ ] AC-7: `--no-capability-diff` stops the downloads, and reasons never hold a path or code.
