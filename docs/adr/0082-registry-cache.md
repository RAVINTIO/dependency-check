---
title: "ADR 0082: Registry read cache"
summary: "How the scanner caches tokenless registry GET reads on disk for one hour."
status: "accepted"
component: "scanner"
version: "0.66.0"
---
# ADR-0082 - Registry read cache

**Feature:** 0000086-registry-cache
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-18T02:33:30Z

## Context

A repeat scan repeats every registry read. Every registry read goes through the tokenless `osvFetch`. Several checks read a 404 as a fact, and advisories must stay fresh.

## Decision

- A fetch wrapper caches GET reads that carry no body and no `Authorization` or `Cookie` header.
- It stores only 200 answers with a body up to 16 MiB, for one hour.
- Each entry is one JSON file named by the SHA-256 of its URL. The folder has mode 0700 and each entry 0600. Writes go to a temporary file, then a rename.
- The cache turns off for a folder that another user owns or that others can write.
- The default folder is `dependency-check` under `XDG_CACHE_HOME`, `LOCALAPPDATA`, or `HOME/.cache`. `--cache-dir` moves it and `--no-cache` turns it off.
- A cache fault falls back to the network.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Cache the OSV batch POST | Advisories must stay fresh, and a POST key needs the body | Rejected |
| Cache 404 answers | A CRAN 404 marks a package as archived, so a stale 404 changes a decision | Rejected |
| Honour HTTP cache headers | Registries send mixed headers, and a fixed TTL is clear to the owner | Rejected |
| A TTL flag | One hour serves the goal, and a flag adds a surface to test | Deferred |

## Consequences

- A second scan within the hour sends far fewer reads.
- A release made within the hour can miss a scan that reads a cached entry.
