---
title: "ADR 0037: Maven resolver"
summary: "How the scanner resolves pom.xml projects with the Maven resolver, and when it skips them."
status: "proposed"
component: "scanner"
version: "0.25.0"
---
# ADR-0037 - Maven resolver

**Feature:** 0000043-java-maven
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T00:12:28Z

## Context

A `pom.xml` holds version ranges, parent models, and imported BOMs. Only the Maven resolver gives the exact tree. Running Maven loads the project model, and build extensions in the repo can run code.

## Decision

- The Maven adapter of ADR-0036 also lists root `pom.xml` files. A `pom.xml` with another `pom.xml` in a parent folder is a module, and its root resolves it.
- A local scan with `--maven` runs the dependency plugin `tree` goal in each root folder, pinned at plugin version 3.8.1. It runs through `execFile` with no shell and stops after 600 seconds.
- Each tree package gives one record. Depth 1 reads direct, and scope `test` reads dev.
- Without `--maven`, and in every GitHub-mode scan, each root `pom.xml` gets a skip with a reason. The scan then exits 4.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Run the resolver by default | Less friction, but it runs repo code with no request | Rejected |
| Read `pom.xml` without the resolver | No code runs, but ranges, parents, and BOMs stay unresolved | Rejected, as the north star requires the resolver |
| Clone each GitHub repo and resolve it | Covers GitHub mode, but runs repo code on the scan host | Deferred to the backlog |

## Consequences

- Local Maven projects get the full tree with OSV, hash, and SBOM results.
- A Maven repo scanned without `--maven` fails the gate with a reason that names the flag.
