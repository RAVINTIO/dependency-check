---
title: "ADR 0063: sbt resolver"
summary: "How an --sbt option resolves build.sbt projects with no lock plugin."
status: "accepted"
component: "scanner"
version: "0.50.0"
---
# ADR-0063 - sbt resolver

**Feature:** 0000067-sbt-resolver
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:49:42Z

## Context

ADR-0042 reads `build.sbt.lock`, which few sbt repos commit. ADR-0037 resolves `pom.xml` through Maven behind `--maven`. ADR-0052 runs that resolver on a repo archive in GitHub mode.

## Decision

- The CLI gains `--sbt`. It runs `sbt -batch "export Runtime/fullClasspath"` in each root `build.sbt` folder, through `execFile` with no shell.
- The Maven adapter lists `build.sbt`. It reads the resolver output, never the build file.
- Each jar path in the Coursier `/maven2/` layout gives a Maven record. Records carry no direct flag and no hash.
- A `build.sbt` beside `build.sbt.lock` gives no entry. A `build.sbt` under another `build.sbt` gives no entry.
- Without `--sbt`, a root `build.sbt` skips with a reason that names the option, as `pom.xml` does.
- GitHub mode shares the repo archive checkout of ADR-0052.
- The terms "sbt resolver" and "root build" enter the glossary.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Parse `build.sbt` text | Scala code, with versions in variables and plugins | Rejected |
| Run `dependencyTree` | Needs a plugin in sbt before 1.4, and its text varies by version | Rejected |
| Run `makePom` and the Maven resolver | Needs both programs and a second run | Rejected |

## Consequences

- sbt repos with no lock gain a report with `--sbt`.
- A root `build.sbt` without `--sbt` gives a skip, so `--allow-skips` governs the exit code as for `pom.xml`.
- Resolved records warn on `integrity-missing`, as the classpath holds no hash.
