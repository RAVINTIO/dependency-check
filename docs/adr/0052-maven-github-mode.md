---
title: "ADR 0052: Maven in GitHub mode"
summary: "How a GitHub-mode scan resolves root pom.xml files from the repo archive behind --maven."
status: "proposed"
component: "scanner"
version: "0.39.0"
---
# ADR-0052 - Maven in GitHub mode

**Feature:** 0000062-maven-github-mode
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T03:49:48Z

## Context

ADR-0037 runs the Maven resolver on local scans only, behind `--maven`, and warns that Maven can run repo code. A GitHub-mode scan skips each root `pom.xml`. ADR-0035 already fetches repo archives for import scans.

## Decision

- With `--maven`, a GitHub source extracts its repo archive into a scratch folder on the first root `pom.xml` read, and resolves each pom folder there.
- The extract writes regular files only. A path with `..`, a leading `/`, or a backslash fails the extract, and each pom skips with the cause.
- The scan removes the scratch folder when the repo scan ends, whatever the outcome.
- Without `--maven`, a GitHub-mode pom takes the local `--maven` reason.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Clone each repo with `git` | Full history and a second program on `PATH` | Rejected |
| Run Maven in a container | Isolation, but a container runtime is not portable to every scan host | Rejected |

## Consequences

- GitHub-mode scans with `--maven` gain Maven records, and no longer exit 4 for each pom.
- Maven runs repo code on the scan host for every repo with a root `pom.xml`. The flag stays opt-in, and the docs repeat the warning.
