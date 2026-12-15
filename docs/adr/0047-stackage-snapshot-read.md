---
title: "ADR 0047: Stackage snapshot read"
summary: "How the scanner records the direct dependencies of a Stack project from its verified snapshot."
status: "proposed"
component: "scanner"
version: "0.34.0"
---
# ADR-0047 - Stackage snapshot read

**Feature:** 0000069-stackage-snapshot-read
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T03:20:24Z

## Context

`stack.yaml.lock` pins extra-deps only. It names the Stackage snapshot by URL, size, and SHA-256. A snapshot lists thousands of packages, and a project uses a few. `package.yaml` names the direct dependencies, but holds block scalars the YAML subset reader refuses.

## Decision

- The Hackage adapter names `package.yaml` as the Stack lockfile's companion. A line reader takes every `dependencies` name and skips block scalars.
- An adapter may name a remote file with `remoteFor`. The scan fetches it with no token and passes it to `parse`.
- The scan reads a snapshot only under the Stackage snapshot repo prefix. Its size and SHA-256 must match the lockfile.
- Each direct name gets its extra-dep version or its snapshot version. Names outside both give no record, and the note counts them.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Record every snapshot package | Complete, but floods the report with unused packages | Rejected |
| Read `.cabal` files | Present in every project, but their names vary | Rejected for this row |
| Extend the YAML subset reader with block scalars | Reuses one reader, but widens a lockfile parser for one field | Rejected |

## Consequences

- Stack projects get direct records for their snapshot packages.
- Transitive snapshot packages stay unread, as no Stack file lists them.
